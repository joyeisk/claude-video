"""Wisma SSP: 30 s construction time-lapse, built and rendered in Blender (Cycles).

Every animated value is a pure function of time, so any frame renders on its own:
  python scene.py --frames 0:720 --out DIR [--res 1920x1080] [--spp 16] [--threads 4]
"""
import argparse, math, os, random, sys, time
import bpy
from mathutils import Vector

FPS, DUR = 24, 30.0
R = random.Random(8)

# ---------- small maths ----------
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def out3(x): return 1 - (1 - clamp(x)) ** 3
def back(x, s=1.3): x = clamp(x) - 1; return 1 + (s + 1) * x ** 3 + s * x * x
def seg(t, a, b): return clamp((t - a) / (b - a))
def lerp(a, b, k): return a + (b - a) * k
def track(keys, t):
    """Monotone cubic (PCHIP) through [(t, v...)]: smooth, never overshoots."""
    ts = [k[0] for k in keys]; t = clamp(t, ts[0], ts[-1]); n = len(ts); res = []
    i = max(j for j in range(n - 1) if ts[j] <= t)
    for c in range(1, len(keys[0])):
        v = [k[c] for k in keys]
        d = [(v[j + 1] - v[j]) / (ts[j + 1] - ts[j]) for j in range(n - 1)]
        def m(j):
            if j in (0, n - 1): return 0.
            a, b = d[j - 1], d[j]
            if a * b <= 0: return 0.
            h0, h1 = ts[j] - ts[j - 1], ts[j + 1] - ts[j]
            return 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b)
        h = ts[i + 1] - ts[i]; s = (t - ts[i]) / h
        res.append((2*s**3 - 3*s*s + 1) * v[i] + (s**3 - 2*s*s + s) * h * m(i)
                   + (3*s*s - 2*s**3) * v[i + 1] + (s**3 - s*s) * h * m(i + 1))
    return res

# ---------- scene + materials ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module='cycles')
sc = bpy.context.scene
LIVE = {}      # named value/RGB nodes changed per frame

def live(tree, name, val):
    n = tree.nodes.new('ShaderNodeRGB' if isinstance(val, tuple) else 'ShaderNodeValue')
    n.outputs[0].default_value = (*val, 1) if isinstance(val, tuple) else val
    LIVE.setdefault(name, []).append(n.outputs[0]); return n.outputs[0]
def put(name, val):
    for s in LIVE.get(name, []): s.default_value = (*val, 1) if isinstance(val, tuple) else val

MATS = {}
def mat(name, col, rough=.7, metal=0., noise=0., scale=.6, rnd=0., haze=False, emit=None, spec=.5):
    m = bpy.data.materials.new(name); MATS[name] = m; m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); o = next(n for n in N if n.type == 'OUTPUT_MATERIAL')
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Base Color'].default_value = (*col, 1); src = None
    if noise or rnd:
        hsv = N.new('ShaderNodeHueSaturation'); hsv.inputs['Color'].default_value = (*col, 1)
        add = None
        if noise:
            g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeTexNoise')
            x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = 3
            L.new(g.outputs['Position'], x.inputs['Vector'])
            r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7
            r.inputs[3].default_value = 1 - noise; r.inputs[4].default_value = 1 + noise
            L.new(x.outputs[0], r.inputs[0]); add = r.outputs[0]
        if rnd:
            i = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeMapRange')
            r.inputs[3].default_value = 1 - rnd; r.inputs[4].default_value = 1 + rnd
            L.new(i.outputs['Random'], r.inputs[0])
            if add is None: add = r.outputs[0]
            else:
                q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'
                L.new(add, q.inputs[0]); L.new(r.outputs[0], q.inputs[1]); add = q.outputs[0]
        L.new(add, hsv.inputs['Value']); L.new(hsv.outputs[0], b.inputs['Base Color'])
    if emit:                      # emit = (colour, live value name)
        b.inputs['Emission Color'].default_value = (*emit[0], 1)
        L.new(live(nt, emit[1], 0.), b.inputs['Emission Strength'])
    if haze:
        cd = N.new('ShaderNodeCameraData'); r = N.new('ShaderNodeMapRange')
        r.inputs[1].default_value = 150; r.inputs[2].default_value = 1500; r.inputs[4].default_value = .93
        r.interpolation_type = 'SMOOTHERSTEP'
        L.new(cd.outputs['View Distance'], r.inputs[0])
        p = N.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = .55
        L.new(r.outputs[0], p.inputs[0])
        e = N.new('ShaderNodeEmission'); L.new(live(nt, 'haze', (.5, .6, .7)), e.inputs[0])
        L.new(live(nt, 'hazeS', 1.), e.inputs[1])
        mx = N.new('ShaderNodeMixShader'); L.new(p.outputs[0], mx.inputs[0])
        L.new(b.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    return m

mat('stone', (.205, .150, .122), .62, noise=.10, scale=1.6, rnd=.05)
mat('sill', (.34, .235, .185), .6)
mat('grey', (.135, .142, .152), .5, noise=.06, rnd=.05)
mat('conc', (.42, .41, .39), .85, noise=.12, scale=.35)
mat('concNew', (.50, .49, .47), .8, noise=.08, scale=.4)
mat('roof', (.72, .72, .70), .6)
mat('dark', (.03, .035, .04), .5)
mat('mull', (.10, .17, .17), .35, .6)
mat('soil', (.30, .155, .075), .95, noise=.30, scale=.12)
mat('soilDk', (.19, .095, .05), .95, noise=.25, scale=.3)
mat('steel', (.30, .31, .33), .4, .8)
mat('yellow', (.80, .42, .02), .45)
mat('crane', (.86, .36, .02), .45)
mat('orange', (.75, .13, .02), .5)
mat('rebar', (.24, .10, .05), .7, .3)
mat('ply', (.48, .30, .13), .7, noise=.1)
mat('hoard', (.012, .035, .52), .5)
mat('white', (.78, .78, .76), .5)
mat('line', (.8, .8, .78), .7)
mat('tile', (.62, .16, .06), .6, noise=.12, scale=3)
mat('brick', (.36, .10, .05), .8, noise=.12, scale=4)
mat('railG', (.03, .15, .12), .5)
mat('bark', (.16, .10, .06), .9)
mat('leaf', (.055, .16, .025), .7, noise=.35, scale=1.4, rnd=.3)
mat('leafFar', (.05, .125, .03), .8, noise=.3, scale=.6, rnd=.3, haze=True)
mat('palm', (.06, .19, .035), .6, rnd=.2)
mat('wallFar', (.62, .60, .55), .8, rnd=.22, haze=True)
mat('roofFar', (.40, .17, .09), .8, rnd=.35, haze=True)
mat('winFar', (.06, .08, .10), .3, haze=True, emit=((1., .62, .28), 'winFar'))
mat('hill', (.05, .10, .06), .95, haze=True)
mat('asph', (.075, .078, .082), .9, noise=.12, scale=.3, haze=True)
mat('grassFar', (.10, .17, .045), .95, noise=.35, scale=.02, haze=True)
mat('tyre', (.02, .02, .02), .8)
mat('lamp', (.8, .8, .8), .4, emit=((1., .72, .40), 'lamp'))
for i, c in enumerate([(.75, .75, .75), (.45, .02, .02), (.03, .03, .035), (.42, .44, .46), (.03, .10, .28)]):
    mat(f'car{i}', c, .25, .2)
mat('logo', (.006, .022, .70), .35, emit=((.02, .08, 1.), 'logo'))
mat('holo', (.01, .05, .3), .5, emit=((.05, .28, 1.), 'holo'))

def glass(name, col, seed, lit):
    """Reflective tinted glazing; each pane gets its own tone and, at dusk, its own light."""
    m = mat(name, col, .06, .55, spec=.8); nt = m.node_tree; N, L = nt.nodes, nt.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    i = N.new('ShaderNodeObjectInfo')
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*col, 1)
    r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .72; r.inputs[4].default_value = 1.3
    L.new(i.outputs['Random'], r.inputs[0]); L.new(r.outputs[0], h.inputs['Value']); L.new(h.outputs[0], b.inputs['Base Color'])
    w = N.new('ShaderNodeTexWhiteNoise'); w.noise_dimensions = '1D'
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 91.7; a.inputs[2].default_value = seed
    L.new(i.outputs['Random'], a.inputs[0]); L.new(a.outputs[0], w.inputs['W'])
    # lights come on one by one: strength = clamp((night*1.25 - random)*6) * brightness
    q = N.new('ShaderNodeMath'); q.operation = 'SUBTRACT'
    L.new(live(nt, 'night', 0.), q.inputs[0]); L.new(w.outputs['Value'], q.inputs[1])
    q2 = N.new('ShaderNodeMath'); q2.operation = 'MULTIPLY'; q2.use_clamp = True; q2.inputs[1].default_value = 6
    L.new(q.outputs[0], q2.inputs[0])
    q3 = N.new('ShaderNodeMath'); q3.operation = 'MULTIPLY'; q3.inputs[1].default_value = lit
    L.new(q2.outputs[0], q3.inputs[0])
    # ceiling lights: brighter towards the head of each window, and some rooms dimmer than others
    tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs[0])
    zr = N.new('ShaderNodeMapRange'); zr.inputs[1].default_value = .6; zr.inputs[2].default_value = 3.4; zr.inputs[3].default_value = .25; zr.inputs[4].default_value = 1.25
    L.new(sx.outputs[2], zr.inputs[0])
    q4 = N.new('ShaderNodeMath'); q4.operation = 'MULTIPLY'; L.new(q3.outputs[0], q4.inputs[0]); L.new(zr.outputs[0], q4.inputs[1])
    q5 = N.new('ShaderNodeMath'); q5.operation = 'MULTIPLY'; L.new(q4.outputs[0], q5.inputs[0]); L.new(r.outputs[0], q5.inputs[1])
    L.new(q5.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = (1., .50, .17, 1)
glass('glass', (.055, .27, .25), 3.1, .42)
glass('curtain', (.07, .37, .34), 7.7, .10)

def ground_mat():
    """Bare earth that turns into paving inside a growing radius."""
    m = mat('site', (.075, .078, .082), .9); nt = m.node_tree; N, L = nt.nodes, nt.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = .12; x.inputs['Detail'].default_value = 4
    L.new(g.outputs['Position'], x.inputs[0])
    def ramp(c0, c1):
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
        r.color_ramp.elements[0].color = (*c0, 1); r.color_ramp.elements[1].color = (*c1, 1); L.new(x.outputs[0], r.inputs[0]); return r.outputs[0]
    v = N.new('ShaderNodeVectorMath'); v.operation = 'DISTANCE'; v.inputs[1].default_value = (18, 20, 0)
    L.new(g.outputs['Position'], v.inputs[0])
    c = N.new('ShaderNodeMath'); c.operation = 'LESS_THAN'; L.new(v.outputs['Value'], c.inputs[0]); L.new(live(nt, 'pave', 0.), c.inputs[1])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(c.outputs[0], mx.inputs[0])
    L.new(ramp((.22, .11, .05), (.40, .22, .11)), mx.inputs[6]); L.new(ramp((.16, .16, .158), (.21, .21, .205)), mx.inputs[7])
    L.new(mx.outputs[2], b.inputs['Base Color'])
ground_mat()

# ---------- mesh builder ----------
class MB:
    def __init__(s): s.v, s.f, s.m, s.names = [], [], [], []
    def mi(s, n):
        if n not in s.names: s.names.append(n)
        return s.names.index(n)
    def faces(s, vs, fs, m):
        o = len(s.v); s.v += vs; k = s.mi(m)
        for f in fs: s.f.append([o + i for i in f]); s.m.append(k)
    def box(s, x0, y0, z0, x1, y1, z1, m, top=None):
        a = [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)]
        if top: tx, ty = top; a += [(x0+tx,y0+ty,z1),(x1-tx,y0+ty,z1),(x1-tx,y1-ty,z1),(x0+tx,y1-ty,z1)]
        else: a += [(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        s.faces(a, [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], m); return s
    def cyl(s, x, y, z0, z1, r, m, n=12, r2=None):
        r2 = r if r2 is None else r2
        p = [(math.cos(2*math.pi*i/n), math.sin(2*math.pi*i/n)) for i in range(n)]
        s.faces([(x+r*c, y+r*d, z0) for c, d in p] + [(x+r2*c, y+r2*d, z1) for c, d in p],
                [tuple(range(n))[::-1], tuple(range(n, 2*n))] + [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m); return s
    def beam(s, p, q, w, m):
        p, q = Vector(p), Vector(q); d = (q - p).normalized()
        a = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized() * w / 2; b = d.cross(a).normalized() * w / 2
        vs = [tuple(e + i*a + j*b) for e in (p, q) for i, j in ((-1,-1),(1,-1),(1,1),(-1,1))]
        s.faces(vs, [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], m); return s
    def prism(s, pts, z0, z1, m):
        n = len(pts)
        s.faces([(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts],
                [tuple(range(n))[::-1], tuple(range(n, 2*n))] + [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m); return s
    def mesh(s, name='m'):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f)
        for n in s.names: me.materials.append(MATS[n])
        me.polygons.foreach_set('material_index', s.m); me.validate(); me.update(); return me

def obj(me, loc=(0, 0, 0), rz=0., scale=1., name='o'):
    if isinstance(me, MB): me = me.mesh(name)
    o = bpy.data.objects.new(name, me); o.location = loc; o.rotation_euler = (0, 0, rz)
    o.scale = (scale,)*3 if isinstance(scale, (int, float)) else scale
    sc.collection.objects.link(o); return o

ANIM = []      # (object, function(t) -> state) ; state None = hidden, else (loc, scale, rz)
def anim(o, fn): ANIM.append([o, fn, 0]); return o
def appear(o, t0, d, off=(0, 0, 0), grow=None, ease=out3, until=99, leave=.5):
    """Move in from `off`, growing on the axes in `grow`; shrink away after `until`."""
    L0, S0, rz = o.location.copy(), o.scale.copy(), o.rotation_euler.z; off = Vector(off)
    def fn(t):
        if t < t0 or t > until + leave: return None
        k = ease(seg(t, t0, t0 + d)); g = max(k, .001); s = list(S0)
        if grow:
            for a in grow: s['xyz'.index(a)] *= g
        if t > until:
            q = max(1 - smooth(seg(t, until, until + leave)), .001); s = [v * q for v in s]
        return (L0 + off * (1 - k), s, rz)
    return anim(o, fn)

# ---------- building dimensions (read off SSP's own photo of the tower) ----------
W, D = 36., 36.
Z = [0, 7, 11.2, 15.4, 19.9] + [19.9 + 3.7 * i for i in range(1, 9)] + [53.8, 59.0]   # slab levels
TOP = Z[12]                       # 49.5 = top of the stone block
SAG, CH = 3.7, 6.; RAD = (CH*CH + SAG*SAG) / (2*SAG); DCX, DCY = 18., RAD - SAG
A0 = math.asin(CH / RAD)
def arc(n, r=RAD): return [(DCX + r*math.sin(-A0 + 2*A0*i/n), DCY - r*math.cos(-A0 + 2*A0*i/n)) for i in range(n + 1)]

T_BLUE, T_DIG, T_STR, T_FAC, T_SITE = 0., 3.2, 7., 13.4, 20.8
def t_floor(i): return T_STR + .1 + i * .47           # storey i (its columns) starts

# --- 0. plan lines and hologram
def holo_box(z0, z1, x0=0, y0=0, x1=W, y1=D, w=.22):
    m = MB(); c = [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
    for z in {z0, z1}:
        for i in range(4): m.beam((*c[i], z), (*c[(i+1) % 4], z), w, 'holo')
    if z1 > z0:
        for p in c: m.beam((*p, z0), (*p, z1), w, 'holo')
    return m
grid = MB()
for x in (1.2, 8, 13, 23, 29, 34.8): grid.beam((x, -7, .15), (x, 48, .15), .14, 'holo'); grid.cyl(x, -8.2, .08, .2, 1.1, 'holo', 24)
g2 = MB()
for y in (1.2, 8, 15, 22, 29, 34.8): g2.beam((-7, y, .15), (44, y, .15), .14, 'holo'); g2.cyl(-8.2, y, .08, .2, 1.1, 'holo', 24)
appear(obj(grid, (0, -8, 0)), .15, 1.1, grow='y', ease=smooth, until=2.7)
appear(obj(g2, (-8, 0, 0)), .4, 1.1, grow='x', ease=smooth, until=2.7)
plan = holo_box(.2, .2, w=.5); a = arc(14)
for p, q in zip(a, a[1:]): plan.beam((*p, .2), (*q, .2), .5, 'holo')
for p, q in (((1, 36), (1, 43.5)), ((1, 43.5), (13, 43.5)), ((13, 43.5), (13, 36))): plan.beam((*p, .2), (*q, .2), .5, 'holo')
appear(obj(plan), .5, .8, grow='xy', ease=smooth, until=2.95, leave=.4)
for i in range(1, 13):
    h = holo_box(Z[i], Z[i], w=.2)
    if i >= 3:
        for p, q in zip(a, a[1:]): h.beam((*p, Z[i]), (*q, Z[i]), .2, 'holo')
    o = obj(h); 
    anim(o, lambda t, z=Z[i], i=i: None if t < 1.1 or t > 3.3 else
         (Vector((0, 0, -z * (1 - smooth(seg(t, 1.1, 2.5))) - z * smooth(seg(t, 2.75, 3.3)) + .2)), (1, 1, 1), 0))
v = MB()
for x, y in ((0,0),(W,0),(W,D),(0,D),(12,0),(24,0)): v.beam((x, y, 0), (x, y, TOP), .2, 'holo')
for x, y in ((1,36.1),(1,43.5),(13,43.5)): v.beam((x, y, 0), (x, y, 58), .2, 'holo')
v.beam((1,43.5,58),(13,43.5,58),.2,'holo').beam((1,36,58),(1,43.5,58),.2,'holo').beam((1,36,58),(13,36,58),.2,'holo').beam((13,36,58),(13,43.5,58),.2,'holo')
anim(obj(v), lambda t: None if t < 1.1 or t > 3.3 else (Vector((0,0,.2)), (1, 1, max(.001, smooth(seg(t, 1.1, 2.5)) - smooth(seg(t, 2.75, 3.3)))), 0))

# --- ground, pit, piles, raft
PX0, PY0, PX1, PY1, DEEP = -1.5, -4.5, 37.5, 45, 5.
S0, S1 = -34., 72.     # plot edges
g = MB(); q = lambda x0, y0, x1, y1, m, z=0.: g.faces([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)], [(0,1,2,3)], m)
q(S0, S0, S1, PY0, 'site'); q(S0, PY1, S1, S1, 'site'); q(S0, PY0, PX0, PY1, 'site'); q(PX1, PY0, S1, PY1, 'site')
obj(g)
g = MB(); B = 3000
q(-B,-B,B,S0,'grassFar'); q(-B,S1,B,B,'grassFar'); q(-B,S0,S0,S1,'grassFar'); q(S1,S0,B,S1,'grassFar')
for w0, w1 in ((-54, -42), (80, 92)): q(-900, w0, 900, w1, 'asph', .04); q(w0, -900, w1, 900, 'asph', .05)
for w in (-170, 210, 330, -300): q(-900, w, 900, w+9, 'asph', .04); q(w, -900, w+9, 900, 'asph', .05)
for i in range(-60, 60): q(i*9., -48.2, i*9.+4, -47.8, 'line', .07); q(-48.2, i*9.+58, -47.8, i*9.+62, 'line', .08) if abs(i*9.+60+48) > 12 else None
obj(g)
g = MB().box(PX0-.4, PY0-.4, -DEEP-1, PX0, PY1+.4, .25, 'steel').box(PX1, PY0-.4, -DEEP-1, PX1+.4, PY1+.4, .25, 'steel') \
    .box(PX0, PY0-.4, -DEEP-1, PX1, PY0, .25, 'steel').box(PX0, PY1, -DEEP-1, PX1, PY1+.4, .25, 'steel')
for i in range(19): g.box(PX0+i*2.05, PY0, -DEEP, PX0+i*2.05+.9, PY0+.35, .2, 'soilDk').box(PX0+i*2.05, PY1-.35, -DEEP, PX0+i*2.05+.9, PY1, .2, 'soilDk')
for i in range(24): g.box(PX0, PY0+i*2.05, -DEEP, PX0+.35, PY0+i*2.05+.9, .2, 'soilDk').box(PX1-.35, PY0+i*2.05, -DEEP, PX1, PY0+i*2.05+.9, .2, 'soilDk')
appear(obj(g), T_DIG-.2, .5, off=(0, 0, -.6), until=20.4)
soil = obj(MB().box(PX0, PY0, -9, PX1, PY1, 0, 'soil'))
anim(soil, lambda t: None if t > 7.4 else (Vector((0, 0, .01 - DEEP * smooth(seg(t, 3.1, 4.7)))), (1, 1, 1), 0))
pm = MB().cyl(0, 0, -16, 0, .55, 'conc', 14).cyl(0, 0, 0, .7, .3, 'rebar', 8).mesh()
XS, YS = [1.2, 8, 13, 23, 29, 34.8], [1.2, 8, 15, 22, 29, 34.8, 41]
for i, x in enumerate(XS):
    for j, y in enumerate(YS):
        appear(obj(pm, (x, y, -DEEP + .5)), 3.9 + i*.13 + j*.09, .5, off=(0, 0, 17.5), ease=lambda k: clamp(k)**1.6, until=8)
appear(obj(MB().box(PX0+.4, 0, 0, PX1-.4, PY1-.6-PY0, .9, 'concNew'), (0, PY0+.4, -DEEP+.3)), 5.7, .8, grow='y', ease=smooth)
cols = MB()
for x in XS:
    for y in YS[:6]: cols.box(x-.5, y-.5, 0, x+.5, y+.5, 1, 'conc')
appear(obj(cols, (0, 0, -DEEP+1.2), scale=(1, 1, DEEP-1.5)), 6.3, .5, grow='z')

# --- structure
def slab(z, th, y0=0., y1=D, x0=.35, x1=W-.35, bulge=False, m='concNew'):
    b = MB()
    if bulge:
        pts = [(x0, 0)] + [(x, y + .25) for x, y in arc(14)] + [(x1, 0), (x1, y1-y0), (x0, y1-y0)]
        b.prism(pts, -th, 0, m)
    else: b.box(x0, 0, -th, x1, y1 - y0, 0, m)
    return b
appear(obj(MB().box(PX0-.2, 0, -.5, PX1+.2, PY1-PY0+.3, 0, 'concNew'), (0, PY0-.1, .06)), 6.75, .6, grow='y', ease=smooth)
def shaft_top(t):                      # the grey core climbs ahead of the floors
    return track([(7.0, 0), (8., 9), (13.9, 58), (30, 58)], t)[0]
for i in range(len(Z) - 1):
    t0 = t_floor(i); h = Z[i+1] - Z[i]; up = i >= 12
    c = MB()
    for x in (XS if not up else (8, 13, 23, 29)):
        for y in (YS[:6] if not up else (8, 15, 22, 29)): c.box(x-.42, y-.42, 0, x+.42, y+.42, 1, 'conc')
    c.box(13.6, 12, 0, 22.4, 12.4, 1, 'conc').box(13.6, 23.6, 0, 22.4, 24, 1, 'conc').box(13.6, 12.4, 0, 14, 23.6, 1, 'conc').box(22, 12.4, 0, 22.4, 23.6, 1, 'conc')
    appear(obj(c, (0, 0, Z[i]), scale=(1, 1, h)), t0, .42, grow='z')
    if i == 12: s = slab(0, .45, 3, 34, 3, 33.5)
    elif i == 13: continue
    else: s = slab(0, .45, 0, D-.35, bulge=i >= 2)
    appear(obj(s, (0, 3 if up else 0, Z[i+1])), t0 + .26, .46, grow='y', ease=smooth)
    # temporary props under the fresh slab
    p = MB()
    for x in range(3, 35, 3):
        for y in range(3, 35, 4): p.box(x-.06, y-.06, 0, x+.06, y+.06, h-.45, 'orange')
    if not up: appear(obj(p, (0, 0, Z[i])), t0 + .2, .2, grow='z', until=t0 + 1.7, leave=.3)
core = MB().box(1.2, 36, -90, 12.8, 43.3, 0, 'conc')
for k in range(24): core.box(1.15, 36, -90+k*3.7, 12.85, 43.35, -89.9+k*3.7, 'concNew')
anim(obj(core), lambda t: None if t < 7 else (Vector((0, 0, shaft_top(t))), (1, 1, 1), 0))
form = MB().box(.6, 35.9, -3.4, 13.4, 43.9, -.4, 'ply').box(.2, 35.7, -3.5, 13.8, 44.3, -3.3, 'yellow')
for x in (.3, 4.6, 9, 13.6):
    for y in (35.8, 44.2): form.box(x-.05, y-.05, -.4, x+.05, y+.05, 1, 'yellow')
form.box(.2, 44.15, .8, 13.8, 44.25, .9, 'yellow').box(.2, 35.75, .8, 13.8, 35.85, .9, 'yellow').box(.2, 35.7, .8, .3, 44.3, .9, 'yellow').box(13.7, 35.7, .8, 13.8, 44.3, .9, 'yellow')
anim(obj(form), lambda t: None if t < 7.3 or t > 14.5 else (Vector((0, 0, shaft_top(t))), (1, 1, max(.001, 1 - seg(t, 14.1, 14.5))), 0))
def deck(t):                            # top finished slab, eased between storeys
    z = 0.
    for i in range(12): z = lerp(z, Z[i+1], smooth(seg(t, t_floor(i) + .35, t_floor(i) + .72)))
    return z
rail = MB()
for z in (.55, 1.1):
    for p, q_ in (((0,0),(12,0)),((24,0),(W,0)),((W,0),(W,D)),((W,D),(13,D)),((0,D),(0,0))): rail.beam((*p, z), (*q_, z), .09, 'yellow')
for i in range(19):
    for p in ((0, i*2), (W, i*2), (i*2, 0)):
        if not (p[1] == 0 and 12 < p[0] < 24) and not (p == (i*2, 0) and i in (0, 18)): rail.box(p[0]-.05, p[1]-.05, 0, p[0]+.05, p[1]+.05, 1.1, 'yellow')
for x in XS:
    for y in YS[:6]:
        for dx in (-.3, 0, .3):
            for dy in (-.3, .3): rail.box(x+dx-.04, y+dy-.04, 0, x+dx+.04, y+dy+.04, 1.7, 'rebar')
rail.box(4, 24, 0, 7, 28, .7, 'ply').box(25, 5, 0, 28, 6.4, .9, 'rebar').box(26, 16, 0, 28.4, 18.4, 1.2, 'steel')
anim(obj(rail), lambda t: None if t < 7.5 or t > 14.2 else (Vector((0, 0, deck(t))), (1, 1, max(.001, 1 - seg(t, 13.8, 14.2))), 0))

# --- facade panels: one bay by one storey, local x along the wall, outward = -y
def panel(w, h, kind, pil=.45):
    b = MB(); hw = w / 2
    lo, hi = {'top': (.85, .75), 'bot': (.55, .85), 'one': (.7, .8), 'pod': (.75, 1.0)}[kind]
    b.box(-hw, -.35, 0, -hw+pil, .25, h, 'stone').box(hw-pil, -.35, 0, hw, .25, h, 'stone')
    b.box(-hw+pil, -.20 if kind != 'top' else -.02, 0, hw-pil, .25, lo, 'stone')
    b.box(-hw+pil, -.20 if kind != 'bot' else -.02, h-hi, hw-pil, .25, h, 'stone')
    if kind != 'top': b.box(-hw+pil-.12, -.62, lo-.28, hw-pil+.12, -.2, lo, 'sill')
    if kind in ('top', 'pod', 'one'): b.box(-hw, -.45, h-.22, hw, -.2, h, 'stone')
    b.box(-hw+pil, .12, lo, hw-pil, .2, h-hi, 'glass')
    b.box(-.05, .04, lo, .05, .14, h-hi, 'mull').box(-hw+pil, .04, lo+(h-hi-lo)*.68, hw-pil, .14, lo+(h-hi-lo)*.68+.08, 'mull')
    return b.mesh('panel')
CACHE = {}
def pan(w, h, k, pil=.45):
    key = (round(w, 3), round(h, 3), k, pil)
    if key not in CACHE: CACHE[key] = panel(w, h, k, pil)
    return CACHE[key]
FACES = {'A': (lambda u: (0, u), -math.pi/2, (-1, 0)), 'B': (lambda u: (u, 0), 0, (0, -1)),
         'C': (lambda u: (W, u), math.pi/2, (1, 0)), 'D': (lambda u: (u, D), math.pi, (0, 1))}
FD = {'B': 0., 'A': .15, 'C': .1, 'D': .25}
def t_row(r): return T_FAC + r * .40
def place(face, u, w, r, z, h, kind, k, out=0., pil=.45):
    f, rz, n = FACES[face]; x, y = f(u)
    o = obj(pan(w, h, kind, pil), (x + n[0]*out, y + n[1]*out, z), rz)
    appear(o, t_row(r) + FD[face] + k * .045 + R.random()*.06, .62, off=(n[0]*9, n[1]*9, 2.5), grow='xyz')
ROWS = [(Z[1], 4.2, 'pod'), (Z[2], 4.2, 'pod'), (16.2, 3.7, 'one')] + [(Z[4+i], 3.7, 'bot' if i % 2 == 0 else 'top') for i in range(8)]
for r, (z, h, kind) in enumerate(ROWS):
    pod = kind == 'pod'; out = .45 if pod else 0.
    for face in 'ABCD':
        if face == 'B' and not pod:
            bw = 2.5
            for i in range(4):
                place('B', 1.3 + bw*(i+.5), bw, r, z, h, kind, i, pil=.36); place('B', W - 1.3 - bw*(i+.5), bw, r, z, h, kind, i, pil=.36)
        else:
            n = 7 if face == 'B' else 9; bw = (36 - 2*1.35) / n
            for i in range(n):
                u = 1.35 + bw*(i+.5)
                if face == 'D' and u < 13.5: continue
                place(face, u, bw, r, z, h, kind, i, out)
    e = .45 if pod else 0.                 # solid corner piers and drum jambs
    for k, (x0, y0, x1, y1) in enumerate([(-.35-e,-.35-e,1.35,1.35),(W-1.35,-.35-e,W+.35+e,1.35),(W-1.35,D-1.35,W+.35+e,D+.35+e),(-.35-e,D-1.35,1.35,D)]
                                         + ([] if pod else [(11.25,-.35,12.08,1.),(23.92,-.35,24.75,1.)])):
        dx, dy = (-1 if x0 < 10 else 1), (-1 if y0 < 10 else 1)
        appear(obj(MB().box(x0, y0, 0, x1, y1, h, 'stone'), (0, 0, z)), t_row(r) + .05*k, .55, off=(dx*7, dy*7, 2), grow='xyz')
def ring(z0, z1, e, m, bul=0.):
    b = MB(); pts = [(-e, -e)]
    if bul: pts += [(x, y - (e - .0) * .8) for x, y in arc(16)]
    pts += [(W+e, -e), (W+e, D+e), (-e, D+e)]
    b.prism(pts, z0, z1, m); return b
appear(obj(ring(15.35, 16.25, .95, 'stone', 1)), t_row(2) - .1, .6, off=(0, 0, 4), grow='xy')
appear(obj(ring(15.95, 16.27, 1.15, 'sill', 1)), t_row(2), .6, off=(0, 0, 4), grow='xy')
def parapet(e, i, z0, z1, m, b):       # outer edge e, inner edge i; four butted runs, open at the drum
    b.box(-e, -e, z0, 12, i, z1, m).box(24, -e, z0, W+e, i, z1, m).box(-e, i, z0, i, D-i, z1, m)
    b.box(W-i, i, z0, W+e, D-i, z1, m).box(-e, D-i, z0, W+e, D+e, z1, m)
pp = MB(); parapet(.5, .3, 0, .8, 'stone', pp); parapet(.7, .4, .8, 1.08, 'sill', pp)
appear(obj(pp, (0, 0, TOP+.02)), t_row(11), .6, off=(0, 0, 5))

# --- ground storey: open colonnade in front, solid base to the sides, stair block on the long side
b = MB()
for x in (.4, 7.2, 13.2, 22.8, 28.8, 35.6): b.box(x-.95, -.75, 0, x+.95, 1.1, 6.6, 'stone').box(x-1.1, -.9, 0, x+1.1, 1.2, .8, 'sill')
b.box(-.8, -.8, 6.2, W+.8, 1.2, 7.05, 'stone').box(1, 6.4, 0, W-1, 6.6, 6.4, 'glass')
for x in range(2, 35, 2): b.box(x-.06, 6.2, 0, x+.06, 6.4, 6.4, 'mull')
b.box(1, 6.2, 3.1, W-1, 6.4, 3.25, 'mull')
for i in range(10):
    y = min(1.35 + i*3.7, D-.4)
    b.box(-.72, y-.5, 0, .3, y+.5, 7.0, 'stone').box(W-.3, y-.5, 0, W+.72, y+.5, 7.0, 'stone')
b.box(-.65, 6, 5.9, .25, D-.5, 7.02, 'stone').box(W-.25, 1, 5.9, W+.65, D-.5, 7.02, 'stone').box(-.3, 6, 0, .1, D, 5.9, 'dark').box(W-.1, 6, 0, W+.3, D, 5.9, 'dark')
b.box(13, D-.3, 0, W+.8, D+.8, 7.05, 'stone')
appear(obj(b), T_FAC - .3, .8, grow='z')
s = MB().box(-5, 2.2, 0, -.4, 12.6, 13.2, 'stone').box(-5.25, 1.95, 13.2, -.4, 12.85, 13.6, 'sill')
for z in (6.3, 10.6): s.box(-5.06, 4, z, -4.9, 5.2, z+1.9, 'glass')
appear(obj(s), T_FAC + .5, .9, grow='z')

# --- curved glass drum, glazed band and rooftop storey
def gpanel(w, h, m='curtain', rows=2, cols=1):
    b = MB(); hw = w/2; b.box(-hw, 0, 0, hw, .1, h, m)
    for i in range(cols + 1): x = -hw + w*i/cols; b.box(x-.045, -.07, 0, x+.045, .05, h, 'mull')
    for i in range(rows): b.box(-hw, -.05, h*i/rows-.04, hw, .05, h*i/rows+.04, 'mull')
    return b.mesh('gp')
NA = 11; pts = arc(NA); sw = math.dist(pts[0], pts[1]); drum_z = [16.27] + [Z[4+i] for i in range(9)] + [55.2]
for r in range(len(drum_z) - 1):
    h = drum_z[r+1] - drum_z[r]; me = gpanel(sw + .01, h, rows=2 if h < 5 else 3)
    for i in range(NA):
        (x0, y0), (x1, y1) = pts[i], pts[i+1]; an = math.atan2(y1-y0, x1-x0); n = (math.sin(an), -math.cos(an))
        appear(obj(me, ((x0+x1)/2, (y0+y1)/2, drum_z[r]), an), 15.9 + r*.40 + abs(i-5)*.04, .6, off=(n[0]*11, n[1]*11, 3), grow='xyz')
appear(obj(MB().prism([(x, y-.12) for x, y in arc(16)] + [(24, 6), (12, 6)], 55.2, 55.55, 'roof')), 20.3, .5, off=(0, 0, 5), grow='xy')
BX0, BY0, BX1, BY1 = 2.4, 2.4, 33.6, 33.6
def band(x, y, rz, n, w, k): appear(obj(gpanel(w, 4.3, rows=2, cols=1), (x, y, TOP+.4), rz), 19.3 + k*.03, .5, off=(n[0]*6, n[1]*6, 3), grow='xyz')
nb = 16; bw = (BY1-BY0)/nb
for i in range(nb):
    band(BX0, BY0+bw*(i+.5), -math.pi/2, (-1, 0), bw, i); band(BX1, BY0+bw*(i+.5), math.pi/2, (1, 0), bw, i); band(BX0+bw*(i+.5), BY1, math.pi, (0, 1), bw, i)
    if not 12.6 < BX0+bw*(i+.5) < 23.4: band(BX0+bw*(i+.5), BY0, 0, (0, -1), bw, i)
appear(obj(MB().box(BX0-.2, BY0-.2, TOP+4.7, BX1+.2, BY1+.2, TOP+5.05, 'sill')), 20.0, .5, off=(0, 0, 5), grow='xy')
ph = MB(); x0, y0, x1, y1 = 3.6, 3.6, 32.4, 32.6; z0, z1 = TOP+5.0, 60.2
ph.box(x0, y0, z0, x1, y1, z1, 'stone')
for i in range(9):
    c = y0 + 2.2 + i*3.05
    for xx in (x0-.05, x1-.02): ph.box(xx, c-.85, z0+1.9, xx+.07, c+.85, z0+4.2, 'glass').box(xx-.06, c-.95, z0+1.65, xx+.12, c+.95, z0+1.9, 'sill')
    c = x0 + 2.2 + i*3.02
    ph.box(c-.85, y0-.05, z0+1.9, c+.85, y0+.02, z0+4.2, 'glass').box(c-.95, y0-.1, z0+1.65, c+.95, y0+.02, z0+1.9, 'sill')
appear(obj(ph), 20.1, .6, off=(0, 0, 9), grow='xy')
appear(obj(MB().box(x0-.9, y0-.9, z1, x1+.9, y1+.9, z1+.5, 'roof').box(15, 14, z1+.5, 22, 20, z1+2.2, 'grey')), 20.5, .6, off=(0, 0, 11), grow='xy')

# --- grey service core cladding with the SSP sign
nseg = 15; hh = 58.6 / nseg
cl = MB().box(.75, 35.95, 0, 13.2, 43.75, hh-.05, 'grey').box(.85, 36, hh-.05, 13.1, 43.6, hh, 'dark')
cl0 = cl.mesh()                        # plain panel behind the sign
for y, z in ((38.2, 1.3), (40.6, 2.0)): cl.box(.68, y, z, .8, y+1.1, z+.55, 'glass')
for x in (4, 8.5): cl.box(x, 43.7, 1.4, x+1.1, 43.82, 2.1, 'glass')
cl = cl.mesh()
for i in range(nseg): appear(obj(cl if i < 13 else cl0, (0, 0, i*hh)), 13.8 + i*.36, .6, off=(-7, 5, 1), grow='xyz')
appear(obj(MB().box(.4, 35.8, 58.6, 13.5, 44.1, 59.1, 'roof')), 19.6, .5, off=(0, 0, 8), grow='xy')

def logo_shapes():
    """SSP mark, traced from the company's website header (x right, y up, 0-324 wide)."""
    def bez(p0, p1, p2, n=7): return [((1-k)**2*p0[0]+2*k*(1-k)*p1[0]+k*k*p2[0], (1-k)**2*p0[1]+2*k*(1-k)*p1[1]+k*k*p2[1]) for k in [i/n for i in range(n+1)]]
    s1 = [(0,0),(57,0)] + bez((57,45),(58,62),(72,67)) + bez((100,74),(123,80),(123,104)) + [(123,160),(66,160)] + bez((66,110),(66,88),(46,82)) + bez((16,76),(0,72),(0,56))
    s2 = [(69,0),(126,0)] + bez((126,34),(127,50),(142,55)) + bez((172,62),(194,68),(194,92)) + [(194,160),(136,160)] + bez((136,98),(136,76),(118,71)) + bez((90,64),(69,58),(69,42))
    p = [(138,0)] + bez((304,0),(324,0),(324,20)) + bez((324,72),(324,95),(300,95)) + [(266,95),(266,160),(207,160)] + bez((207,86),(207,64),(188,59)) + bez((158,52),(138,46),(138,30))
    f = lambda s: [(x, 160 - y) for x, y in s]
    return f(s1), f(s2), f(p), f([(262,37)] + bez((272,37),(281,38),(281,46)) + bez((281,48),(281,56),(272,56)) + [(262,56)])
def logo_mesh(width=6.2, depth=.22):
    k = width / 324; b = MB(); a_, b_, p_, hole = logo_shapes()
    from mathutils.geometry import tessellate_polygon
    for loops in ([a_], [b_], [p_, hole]):
        flat = [v for l in loops for v in l]; tris = tessellate_polygon([[Vector((x, y, 0)) for x, y in l] for l in loops])
        n = len(flat); vs = [(x*k, 0., y*k) for x, y in flat] + [(x*k, -depth, y*k) for x, y in flat]; fs = []
        for tr in tris: fs += [tuple(tr), tuple(i + n for i in tr)[::-1]]
        o = 0
        for l in loops:
            m = len(l); fs += [(o+i, o+(i+1) % m, o+(i+1) % m+n, o+i+n) for i in range(m)]; o += m
        b.faces(vs, fs, 'logo')
    return b
lg = obj(logo_mesh(), (.7, 43.0, 53.8), -math.pi/2)
appear(lg, 21.7, .7, off=(-9, 0, 0), grow='xz', ease=back)

# --- tower crane (the mast runs below ground, so climbing is one move)
def crane_z(t): return track([(5.6, 2), (7.2, 24), (13.8, 74), (19.8, 74), (21.6, 3)], t)[0]
def crane_a(t): return math.radians(178 + 34 * math.sin(t * .95) - 10 * math.sin(t * .37))
CXY = (44.5, 27)
m = MB()
for x in (-1, 1):
    for y in (-1, 1): m.box(x-.14, y-.14, -90, x+.14, y+.14, 0, 'crane')
for i in range(45):
    z = -90 + i*2
    for a_, b_ in (((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))): m.beam((*a_, z), (*b_, z+2), .11, 'crane').beam((*a_, z), (*b_, z), .1, 'crane')
vis = lambda t: 5.6 <= t < 21.6
anim(obj(m), lambda t: ((*CXY, crane_z(t)), (1, 1, 1), 0) if vis(t) else None)
j = MB().box(-1.4, -1.4, 0, 1.4, 1.4, 1.2, 'steel').box(.9, -2.6, .4, 2.6, -1.1, 2.6, 'white').box(2.55, -2.5, 1.2, 2.65, -1.2, 2.4, 'dark')
for y in (-.8, .8): j.beam((-13, y, 1.6), (44, y, 1.6), .2, 'crane')
j.beam((0, 0, 3.2), (44, 0, 3.0), .22, 'crane')
for i in range(29):
    x = i*1.5
    for y in (-.8, .8): j.beam((x, y, 1.6), (x+.75, 0, 3.2), .09, 'crane').beam((x+.75, 0, 3.2), (x+1.5, y, 1.6), .09, 'crane')
    j.beam((x, -.8, 1.6), (x, .8, 1.6), .09, 'crane')
for y in (-.7, .7): j.beam((0, y, 1.2), (0, 0, 9.5), .22, 'crane')
j.beam((0, 0, 9.4), (28, 0, 3.2), .1, 'steel').beam((0, 0, 9.4), (-12, 0, 1.7), .1, 'steel').box(-13.5, -1.2, -.8, -10, 1.2, 1.5, 'conc')
anim(obj(j), lambda t: ((*CXY, crane_z(t)), (max(.05, 1 - smooth(seg(t, 19.9, 21.4))), 1, 1), crane_a(t)) if vis(t) else None)
hk = MB().box(-.05, -.05, 0, .05, .05, 1, 'dark')
ld = MB().box(-2.2, -.5, -1.3, 2.2, .5, -.4, 'rebar').beam((-1.8, 0, -.4), (0, 0, 1.1), .07, 'dark').beam((1.8, 0, -.4), (0, 0, 1.1), .07, 'dark').box(-.25, -.25, .9, .25, .25, 1.6, 'yellow')
def hook(t):
    r = 22 + 9*math.sin(t*1.2); a_ = crane_a(t); z = crane_z(t); drop = 7 + 4.5*math.sin(t*1.7 + 1)
    return CXY[0] + r*math.cos(a_), CXY[1] + r*math.sin(a_), z + 1.4, drop
hv = lambda t: 7.4 < t < 19.8
anim(obj(hk), lambda t: (lambda x, y, z, d: ((x, y, z-d), (1, 1, d), 0))(*hook(t)) if hv(t) else None)
anim(obj(ld), lambda t: (lambda x, y, z, d: ((x, y, z-d-1), (1, 1, 1), crane_a(t)+.6))(*hook(t)) if hv(t) else None)

# --- plant on site
def digger():
    b = MB().box(-1.9, -1.5, 0, 1.9, -.9, .9, 'tyre').box(-1.9, .9, 0, 1.9, 1.5, .9, 'tyre').box(-1.6, -1.3, .9, 1.5, 1.3, 2.3, 'yellow', (.15, .05))
    b.box(.1, .1, 2.2, 1.5, 1.25, 3.3, 'dark', (.12, .08)).box(-2.1, -1.2, 1.1, -1.5, 1.2, 2.2, 'dark')
    return b.beam((1.2, -.4, 1.8), (4.6, -.4, 4.4), .5, 'yellow').beam((4.6, -.4, 4.4), (6.3, -.4, 1.5), .38, 'yellow').box(5.7, -1, .5, 6.8, .2, 1.6, 'steel', (.2, 0)).mesh()
def truck():
    b = MB().box(-3.6, -1.2, .8, 3.4, 1.2, 1.2, 'dark').box(2, -1.2, 1.1, 3.7, 1.2, 3.1, 'orange', (.15, .05)).box(3.5, -1, 2, 3.72, 1, 2.8, 'dark')
    b.box(-3.7, -1.25, 1.3, 1.7, 1.25, 2.9, 'yellow', (-.15, -.1)).box(-3.5, -1.1, 2.7, 1.5, 1.1, 3.15, 'soil', (.8, .5))
    for x in (-2.7, -1.5, 2.6):
        for y in (-1.25, 1.0): b.box(x-.5, y, 0, x+.5, y+.3, 1, 'tyre', (.18, 0))
    return b.mesh()
dg, tk = digger(), truck()
for x, y, a0, ph_, tt in ((8, 14, .4, 0, 5.5), (27, 30, 2.5, 2, 5.5), (-10, 3, .2, 1, 8.5), (12, -12, 1.3, 4, 9.)):
    o = obj(dg, (x, y, 0)); pit = 0 < x < 36 and y > 0
    anim(o, lambda t, x=x, y=y, a0=a0, ph_=ph_, tt=tt, pit=pit: None if t < 2.9 or t > tt else
         (Vector((x, y, (-DEEP*smooth(seg(t, 3.1, 4.7)) if pit else 0))), (back(seg(t, 2.9, 3.3))*(1-seg(t, tt-.3, tt)) + .001,)*3, a0 + .8*math.sin(t*2.4+ph_)))
for k, (y, d0, sp) in enumerate(((-16, 3., 17), (-20, 4.4, -15), (-16, 6.6, 16), (-20, 9., -17), (-16, 11.5, 17), (-20, 14, -15))):
    anim(obj(tk), lambda t, y=y, d0=d0, sp=sp: None if not d0 < t < d0 + 5.2 else ((18 - math.copysign(44, sp) + sp*(t-d0), y, 0), (1, 1, 1), 0 if sp > 0 else math.pi))
g = MB()                                 # materials, cabins and hoarding: gone once the site is finished
for i in range(4): g.box(-26, 8+i*8, 0, -20, 14+i*8, 2.6, ('white', 'hoard')[i % 2]).box(-26.06, 9+i*8, 1, -19.94, 10+i*8, 2, 'dark')
for i in range(5): g.box(48, -14+i*2.4, 0, 60, -12.6+i*2.4, .9, ('rebar', 'ply', 'steel')[i % 3])
for i in range(6): g.cyl(52+(i % 3)*3, 40+(i//3)*4, 0, 2, 1.1, 'conc', 14)
appear(obj(g), 3.0, .5, grow='z', until=19.8)
hb = MB(); n = 21; w = (S1 - S0) / n
for i in range(n):
    u = S0 + i*w; mm = 'hoard' if i % 3 else 'white'
    if i not in (8, 9): hb.box(u, S0, 0, u+w-.06, S0+.12, 2.4, mm)
    hb.box(u, S1-.12, 0, u+w-.06, S1, 2.4, mm).box(S0, u, 0, S0+.12, u+w-.06, 2.4, mm).box(S1-.12, u, 0, S1, u+w-.06, 2.4, mm)
appear(obj(hb), 2.5, .7, grow='z', until=20.6)

# --- finished grounds
def tree(r=2.4, h=6.5, leaf='leaf', trunk=True, n=9, seed=1):
    rr = random.Random(seed); b = MB()
    if trunk: b.cyl(0, 0, 0, h*.62, .22, 'bark', 7, .13)
    import bmesh
    for i in range(n):
        an, d = rr.random()*6.28, rr.random()**.5*r*.75; s = r*rr.uniform(.42, .72)
        c = Vector((d*math.cos(an), d*math.sin(an), h*.72 + rr.uniform(-.8, 1.3)*r*.42))
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3 if trunk else 2, radius=s)
        b.faces([tuple(c + v.co*(1 + rr.uniform(-.17, .17))) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], leaf); bm.free()
    return b.mesh('tree')
def palm(h=8):
    b = MB().cyl(0, 0, 0, h, .24, 'bark', 8, .15)
    for i in range(13):
        a_ = i*2.4; c, s_ = math.cos(a_), math.sin(a_); el = .55 - (i % 3)*.4; p = Vector((0, 0, h)); w = .16
        for k in range(6):
            q_ = p + Vector((c, s_, el - k*.27)) * .62; w2 = (.42, .5, .46, .36, .2, .03)[k]; n_ = Vector((-s_, c, 0))
            dz = Vector((0, 0, -.16)); vs = [p-n_*w+dz, p, p+n_*w+dz, q_+n_*w2+dz, q_, q_-n_*w2+dz]
            b.faces([tuple(v) for v in vs], [(0,1,4,5),(1,2,3,4)], 'palm'); p, w = q_, w2
    return b.mesh('palm')
trees = [tree(seed=i) for i in range(4)]; pl = palm()
def plant(me, x, y, s, t0): appear(obj(me, (x, y, .05), R.random()*6.28, s), t0 + R.random()*.3, .7, grow='xyz', ease=back)
for i in range(6): plant(pl, 2.5 + i*3.1, -7.6, R.uniform(.8, 1.05), 21.3 + i*.1)
for i in range(4): plant(pl, 26 + i*3.1, -7.6, R.uniform(.8, 1.05), 21.9 + i*.1)
for i in range(7): plant(trees[i % 4], -31, 60 - i*9.5, R.uniform(.9, 1.25), 21.5 + i*.13)
for i in range(6): plant(trees[(i+1) % 4], 26 + i*8, -31, R.uniform(.75, 1.05), 21.7 + i*.12)
for i in range(6): plant(trees[(i+2) % 4], 52 + (i % 2)*8, 0 + i*10, R.uniform(.9, 1.2), 21.5 + i*.1)
for i in range(3): plant(trees[i], -9.5, 17 + i*9, .72, 22. + i*.12)
k = MB().box(0, -9.2, 0, 21.5, -6, .28, 'line').box(.25, -8.95, .1, 21.25, -6.25, .34, 'palm').box(24, -9.2, 0, 37, -6, .28, 'line').box(24.25, -8.95, .1, 36.75, -6.25, .34, 'palm')
k.box(-11, 14, 0, -8, 40, .28, 'line').box(-10.8, 14.2, .1, -8.2, 39.8, .34, 'palm')
for i in range(15): k.box(-27, 6+i*2.9, .01, -21.5, 6.12+i*2.9, .03, 'line').box(-17.5, 6+i*2.9, .01, -12, 6.12+i*2.9, .03, 'line')
for i in range(9): k.box(-24+i*2.9, -29, .01, -23.88+i*2.9, -23.5, .03, 'line')
appear(obj(k), 21.1, .7, off=(0, 0, -.5))
fn = MB()
for side in ('s', 'w'):
    for i in range(28):
        u = S0 + i*3.8; f = (lambda a_, b_, c_, d_, z0, z1, mm: fn.box(a_, b_, z0, c_, d_, z1, mm)) if side == 's' else (lambda a_, b_, c_, d_, z0, z1, mm: fn.box(b_, a_, z0, d_, c_, z1, mm))
        if side == 's' and 2 <= u <= 14 or side == 'w' and i == 0: continue
        f(u-.25, S0-.25, u+.25, S0+.25, 0, 1.9, 'brick'); f(u-.32, S0-.32, u+.32, S0+.32, 1.9, 2.05, 'tile'); f(u, S0-.12, u+3.8, S0+.12, 0, .6, 'brick')
        for q_ in range(1, 9): f(u+q_*.42-.03, S0-.03, u+q_*.42+.03, S0+.03, .6, 1.55, 'railG')
        f(u, S0-.04, u+3.8, S0+.04, 1.5, 1.6, 'railG')
appear(obj(fn), 21.0, .7, grow='z')
gh = MB().box(-2, -2, 0, 2, 2, .3, 'line').box(-1.7, -1.7, .3, 1.7, 1.7, 1.2, 'brick').box(-1.65, -1.65, 1.2, 1.65, 1.65, 2.6, 'glass').box(-2.9, -2.9, 2.7, 2.9, 2.9, 2.85, 'white').box(-2.95, -2.95, 2.85, 2.95, 2.95, 4.6, 'tile', (2.9, 2.9))
appear(obj(gh, (6, -27, 0)), 21.6, .6, grow='xyz', ease=back)
def car(c):
    b = MB().box(-2.15, -.88, .35, 2.15, .88, .95, c, (.08, .06)).box(-1.5, -.8, .95, 1.15, .8, 1.5, 'dark', (.45, .14)).box(-1.0, -.66, 1.48, .7, .66, 1.54, c)
    for x in (-1.35, 1.35):
        for y in (-.92, .7): b.box(x-.33, y, 0, x+.33, y+.22, .66, 'tyre', (.1, 0))
    return b.mesh('car')
cars = [car(f'car{i}') for i in range(5)]; kk = 0
for i in range(14):
    for x, a_ in ((-24.3, 0), (-14.7, math.pi)):
        if R.random() < .2: continue
        kk += 1; appear(obj(cars[R.randrange(5)], (x, 7.5+i*2.9, 0), a_), 21.7 + kk*.055, .8, off=(0, -26, 0), grow='xyz')
for i in range(8):
    if i in (3,): continue
    appear(obj(cars[(i*2) % 5], (-22.4+i*2.9, -26.3, 0), math.pi/2), 22.2 + i*.09, .8, off=(26, 0, 0), grow='xyz')
for i, (y, sp, c, x0) in enumerate(((-50.7, 11, 0, -200), (-45.4, -12, 1, 260), (-50.7, 11, 3, -330), (-45.4, -12, 4, 160), (-50.7, 11, 2, -90), (-45.4, -12, 0, 330))):
    anim(obj(cars[c]), lambda t, y=y, sp=sp, x0=x0: ((x0 + sp*t, y, .06), (1, 1, 1), 0 if sp > 0 else math.pi))
lp = MB().cyl(0, 0, 0, 7.5, .1, 'steel', 8, .07).beam((0, 0, 7.4), (1.6, 0, 7.7), .1, 'steel').box(1.1, -.18, 7.6, 2.1, .18, 7.75, 'lamp').mesh()
for i, (x, y, a_) in enumerate(((-19.5, 2, 0), (-19.5, 22, 0), (-19.5, 42, 0), (-4, -21, 1.57), (30, -21, 1.57), (46, 4, 3.1))): appear(obj(lp, (x, y, 0), a_), 21.4 + i*.08, .5, grow='z')

# --- neighbourhood and hills
ft = [tree(3.6, 7, 'leafFar', False, 6, 20+i) for i in range(4)]
def shop(n, fl, seed):
    b = MB(); h = fl*3.4
    b.box(0, 0, 0, n*6.5, 14, h, 'wallFar').box(-.4, -.4, h, n*6.5+.4, 14.4, h+.3, 'wallFar').box(-.3, 1, h+.3, n*6.5+.3, 13, h+2.6, 'roofFar', (0, 5.8))
    for f in range(fl):
        for i in range(n):
            for y0, y1 in ((-.05, .02), (13.98, 14.05)): b.box(i*6.5+1, y0, f*3.4+1, i*6.5+5.5, y1, f*3.4+2.6, 'winFar')
        for x0 in (-.05, n*6.5-.02): b.box(x0, 3, f*3.4+1, x0+.07, 11, f*3.4+2.4, 'winFar')
    return b.mesh('shop')
shops = [shop(n, f, 0) for n, f in ((8, 3), (6, 4), (10, 3), (5, 5), (4, 9))]
def on_road(x, y, m=6): return any(a_-m < c < b_+m for a_, b_ in ((-54,-42),(80,92),(-170,-161),(210,219),(330,339),(-300,-291)) for c in (x, y))
for gx in range(-9, 10):
    for gy in range(-12, 13):
        x, y = gx*72 + R.uniform(-3, 3), gy*40 + 12
        if -130 < x + 25 < 120 and -165 < y < 100 or on_road(x, y+7, 9) or R.random() < .18: continue
        if x < 80 < x + 66 or x < -42 < x+66: continue
        obj(shops[4] if R.random() < .06 else shops[R.randrange(4)], (x, y, 0))
nt_ = 0
while nt_ < 900:
    x, y = R.uniform(-620, 620), R.uniform(-620, 620); d = math.hypot(x-18, y-20)
    if on_road(x, y, 4) or (S0-5 < x < S1+5 and S0-5 < y < S1+5) or d < 135 or R.random() < d/900: continue
    obj(ft[R.randrange(4)], (x, y, -.6), R.random()*6, R.uniform(.7, 1.5)); nt_ += 1
for i in range(16): obj(ft[i % 4], (-36+i*7.4 if i < 14 else 200, 98, -.6), i, 1.0)
hl = MB(); n = 140
def hill(a_, k): return 60 + 55*math.sin(a_*3+k) + 40*math.sin(a_*7+2*k) + 18*math.sin(a_*17+k*3) + 9*math.sin(a_*41)
for rad, k, sc_ in ((1500, 1., .75), (2100, 2.6, 1.35)):
    vs = []
    for i in range(n):
        a_ = 2*math.pi*i/n; vs += [(rad*math.cos(a_), rad*math.sin(a_), -5), ((rad+250)*math.cos(a_), (rad+250)*math.sin(a_), max(15, hill(a_, k))*sc_)]
    hl.faces(vs, [(2*i, (2*i+2) % (2*n), (2*i+3) % (2*n), 2*i+1) for i in range(n)], 'hill')
obj(hl)

# ---------- light ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; N, L = nt.nodes, nt.links; N.clear()
tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sx.inputs[0])
cr = N.new('ShaderNodeMapRange'); cr.interpolation_type = 'SMOOTHERSTEP'; cr.inputs[1].default_value = -.02; cr.inputs[2].default_value = .55; L.new(sx.outputs[2], cr.inputs[0])
pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = .6; L.new(cr.outputs[0], pw.inputs[0])
mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(pw.outputs[0], mix.inputs[0]); L.new(live(nt, 'skyLo', (.6, .7, .8)), mix.inputs[6]); L.new(live(nt, 'skyHi', (.1, .25, .6)), mix.inputs[7])
dv = N.new('ShaderNodeVectorMath'); dv.operation = 'DOT_PRODUCT'; L.new(tc.outputs['Generated'], dv.inputs[0])   # glow round the sun
SUNV = N.new('ShaderNodeCombineXYZ'); L.new(SUNV.outputs[0], dv.inputs[1])
gl = N.new('ShaderNodeMapRange'); gl.inputs[1].default_value = .2; gl.inputs[2].default_value = 1.; gl.interpolation_type = 'SMOOTHERSTEP'; L.new(dv.outputs['Value'], gl.inputs[0])
ga = N.new('ShaderNodeMix'); ga.data_type = 'RGBA'; ga.blend_type = 'ADD'
gm = N.new('ShaderNodeMath'); gm.operation = 'MULTIPLY'; L.new(gl.outputs[0], gm.inputs[0]); L.new(live(nt, 'glowS', .3), gm.inputs[1])
L.new(gm.outputs[0], ga.inputs[0]); L.new(mix.outputs[2], ga.inputs[6]); L.new(live(nt, 'glow', (1, .7, .4)), ga.inputs[7])
az_ = N.new('ShaderNodeMath'); az_.operation = 'ADD'; az_.inputs[1].default_value = .12; L.new(sx.outputs[2], az_.inputs[0])   # drifting clouds
def div(k):
    d = N.new('ShaderNodeMath'); d.operation = 'DIVIDE'; L.new(sx.outputs[k], d.inputs[0]); L.new(az_.outputs[0], d.inputs[1]); return d.outputs[0]
cb = N.new('ShaderNodeCombineXYZ'); L.new(div(0), cb.inputs[0]); L.new(div(1), cb.inputs[1]); L.new(live(nt, 'cloudT', 0.), cb.inputs[2])
cn = N.new('ShaderNodeTexNoise'); cn.inputs['Scale'].default_value = .85; cn.inputs['Detail'].default_value = 7; cn.inputs['Roughness'].default_value = .56; cn.inputs['Distortion'].default_value = .5; L.new(cb.outputs[0], cn.inputs[0])
cm = N.new('ShaderNodeMapRange'); cm.interpolation_type = 'SMOOTHSTEP'; cm.inputs[1].default_value = .50; cm.inputs[2].default_value = .74; cm.inputs[4].default_value = .8; L.new(cn.outputs[0], cm.inputs[0])
fd = N.new('ShaderNodeMapRange'); fd.inputs[1].default_value = .0; fd.inputs[2].default_value = .14; L.new(sx.outputs[2], fd.inputs[0])
cf = N.new('ShaderNodeMath'); cf.operation = 'MULTIPLY'; L.new(cm.outputs[0], cf.inputs[0]); L.new(fd.outputs[0], cf.inputs[1])
cx = N.new('ShaderNodeMix'); cx.data_type = 'RGBA'; L.new(cf.outputs[0], cx.inputs[0]); L.new(ga.outputs[2], cx.inputs[6]); L.new(live(nt, 'cloud', (.9, .9, .9)), cx.inputs[7])
bg = N.new('ShaderNodeBackground'); L.new(cx.outputs[2], bg.inputs[0]); wo = N.new('ShaderNodeOutputWorld'); L.new(bg.outputs[0], wo.inputs[0])
w.cycles.sampling_method = 'MANUAL'; w.cycles.sample_map_resolution = 256
sun = bpy.data.lights.new('sun', 'SUN'); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); sun.angle = math.radians(1.2)
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 6000

SUNK = [(0, 325, 34), (7, 305, 46), (14, 275, 54), (20, 225, 34), (23.5, 205, 17), (26.5, 197, 5), (30, 194, 1)]
#        t   sun r g b  strength | skyLo | skyHi | cloud | haze | glowS
LIGHT = [(0,   1., .90, .76, 3.6,  .62, .74, .86,  .12, .30, .66,  .95, .95, .95,  .58, .70, .82, .30),
         (14,  1., .95, .88, 4.0,  .60, .74, .88,  .10, .28, .66,  1.0, 1.0, 1.0,  .58, .70, .83, .15),
         (20.5,1., .82, .60, 3.9,  .70, .72, .74,  .12, .28, .60,  1.0, .92, .84,  .64, .68, .72, .35),
         (24,  1., .56, .27, 3.3,  .92, .60, .38,  .13, .22, .46,  1.0, .66, .44,  .72, .52, .40, .65),
         (26.8,1., .56, .33, 1.5,  .80, .46, .26,  .055, .115, .27, .58, .36, .27,  .42, .30, .25, .45),
         (30,  1., .55, .36, .45,  .44, .27, .19,  .028, .062, .165, .22, .16, .165,  .20, .16, .17, .25)]
CAM = [(0,   350, 100, 96, 4, 31, 0), (2.2, 339, 112, 74, 22, 28, 0), (5,   322, 68, 31, -1, 29, 0), (7.4, 309, 74, 25, 8, 25, 0),
       (10.5, 294, 98, 27, 25, 23, .03), (14.2, 274, 112, 36, 37, 24, .05), (17.6, 257, 92, 34, 36, 24, .04), (20.6, 242, 86, 62, 43, 24, .02),
       (22.8, 228, 92, 46, 38, 25, .04), (26.4, 222, 110, 12, 30, 25, .15), (30,  219.5, 118, 8.5, 31, 25, .17)]
C0 = Vector((18, 20, 0))

def set_time(t):
    for a_ in ANIM:
        o, fn, last = a_; s = fn(t)
        if s is None:
            if not o.hide_render: o.hide_render = True
            a_[2] = None; continue
        key = (tuple(s[0]), tuple(s[1]), s[2])
        if key == last: continue
        a_[2] = key; o.location, o.scale = s[0], s[1]; o.rotation_euler = (0, 0, s[2])
        if o.hide_render: o.hide_render = False
    saz, sel = track(SUNK, t); a_, e = math.radians(saz), math.radians(sel)
    d = Vector((math.cos(a_)*math.cos(e), math.sin(a_)*math.cos(e), math.sin(e)))
    so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for i in range(3): SUNV.inputs[i].default_value = d[i]
    v_ = track(LIGHT, t); sun.color = v_[0:3]; sun.energy = v_[3]
    put('skyLo', tuple(v_[4:7])); put('skyHi', tuple(v_[7:10])); put('cloud', tuple(v_[10:13])); put('haze', tuple(v_[13:16])); put('glowS', v_[16])
    put('glow', tuple(v_[0:3])); put('cloudT', t*.02)
    n_ = smooth(seg(t, 24.6, 28.2)); put('night', n_*.66); put('winFar', n_*.4); put('lamp', n_*9); put('logo', .10 + n_*.22)
    put('holo', 3.2 * (1 - .7*smooth(seg(t, 2.8, 3.4)))); put('pave', 75*smooth(seg(t, 20.6, 22.0)))
    az, r, h, tz, lens, shx = track(CAM, t); a_ = math.radians(az)
    co.location = C0 + Vector((r*math.cos(a_), r*math.sin(a_), h)); tgt = C0 + Vector((0, 0, tz))
    co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.shift_x = -shx
    sc.view_settings.exposure = track([(0, 0.), (24, 0.), (30, .95)], t)[0]

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--frames', default='0:720'); ap.add_argument('--out', required=True)
    ap.add_argument('--res', default='1920x1080'); ap.add_argument('--spp', type=int, default=16); ap.add_argument('--threads', type=int, default=0); ap.add_argument('--shard', default='0/1', help='k/n: render every n-th frame of the coarse-to-fine order'); ap.add_argument('--look', help='debug camera x,y,z,tx,ty,tz,lens')
    ar = ap.parse_args(); f = [int(x) for x in ar.frames.split(':')]
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = map(int, ar.res.split('x')); r.fps = FPS
    c = sc.cycles; c.device = 'CPU'; c.samples = ar.spp; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 2; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'; c.transmission_bounces = 0; c.caustics_reflective = False; c.caustics_refractive = False
    c.sample_clamp_indirect = 3; c.use_light_tree = False; c.seed = 0; r.use_persistent_data = True
    if ar.threads: r.threads_mode = 'FIXED'; r.threads = ar.threads
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    r.image_settings.file_format = 'PNG'; r.image_settings.compression = 15
    os.makedirs(ar.out, exist_ok=True)
    order = sorted(range(*f), key=lambda n: next(i for i, st in enumerate((48, 24, 12, 6, 3, 1)) if n % st == 0))
    k_, n_sh = map(int, ar.shard.split('/'))
    for n in order[k_::n_sh]:
        p = os.path.join(ar.out, f'{n:04d}.png')
        if os.path.exists(p): continue
        t0 = time.time(); set_time(n / FPS)
        if ar.look:
            q = [float(v) for v in ar.look.split(',')]; co.location = q[:3]; cam.lens = q[6]; cam.shift_x = 0
            co.rotation_euler = (Vector(q[3:6]) - co.location).to_track_quat('-Z', 'Y').to_euler()
        r.filepath = p + '.tmp.png'; bpy.ops.render.render(write_still=True)
        os.replace(r.filepath, p); print(f'frame {n} {time.time()-t0:.1f}s', flush=True)
