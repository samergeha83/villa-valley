# Villa Valley furniture set, built in Blender (bpy 5.x).
# Run:  python3 tools/blender/furniture.py assets/furniture.glb [preview_dir]
# Game frame: x right, y up, +z = front of the item, back edge of the cell at z=-0.75.
# Blender is Z-up, so a game point (x,y,z) is Blender (x,-z,y); the glTF exporter turns it back.
# Material names: '#rrggbb' = the game's colour key (the game sets that exact colour, so the
# colour picker still finds the part); 'glass', 'water', 'screen', 'chrome', 'mirror', 'gold'.
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else 'furniture.glb')
PREV = None
if len(sys.argv) > 2 and '--' not in sys.argv: PREV = sys.argv[2]

bpy.ops.wm.read_factory_settings(use_empty=True)
C = 1.5 * .92

# ---------------- materials ----------------
WOODS = {'#9a6a3c', '#7a5230', '#5a3a1c', '#c8945a', '#4a3020', '#6b4428'}
FABRIC = {'#2e7d6b', '#276b5c', '#4c8dff', '#7ed957', '#b388ff', '#ff7eb6', '#ffd23f', '#e8e2d6', '#fff3c4', '#1d3557'}
_mats = {}

def wood_image():
    n = 256
    rng = np.random.default_rng(3)
    y = np.linspace(0, 1, n)[:, None]; x = np.linspace(0, 1, n)[None, :]
    warp = np.sin(x * 6 + np.sin(y * 3) * 1.5) * .02
    rings = np.sin((y + warp + rng.normal(0, .002, (n, n))) * 90) * .5 + .5
    fine = rng.normal(0, 1, (n, n)); fine = (fine + np.roll(fine, 1, 1) + np.roll(fine, 2, 1)) / 3
    v = .80 + rings * .14 + fine * .025
    v = np.clip(v, 0, 1)
    rgba = np.ones((n, n, 4), np.float32); rgba[..., 0] = v; rgba[..., 1] = v * .985; rgba[..., 2] = v * .96
    img = bpy.data.images.new('woodgrain', n, n)
    img.pixels = rgba.ravel()
    img.file_format = 'JPEG'
    img.pack()
    return img
WOODIMG = wood_image()

def srgb2lin(c):
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4

def M(name):
    if name in _mats: return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    def col(h): return [srgb2lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)] + [1]
    rough, metal = .55, 0
    if name.startswith('#'):
        b.inputs['Base Color'].default_value = col(name)
        if name in WOODS:
            rough = .5
            t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = WOODIMG
            mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
            mix.inputs['Factor'].default_value = 1
            mix.inputs[6].default_value = col(name)
            m.node_tree.links.new(t.outputs['Color'], mix.inputs[7])
            m.node_tree.links.new(mix.outputs[2], b.inputs['Base Color'])
        elif name in FABRIC: rough = .92
        elif name in ('#ffffff', '#f2f2f2', '#fafafa'): rough = .18
        elif name in ('#111111', '#111111'): rough = .12
    else:
        # the game has no environment map, so metals stay half-metallic or they render black
        spec = {'chrome': ('#d9dde2', .22, .45), 'gold': ('#e6c35a', .3, .45), 'mirror': ('#dcebf2', .08, .3),
                'glass': ('#cfe8f5', .05, 0), 'water': ('#7fc8ee', .05, 0), 'screen': ('#0d1622', .2, 0),
                'steel': ('#b8bec6', .3, .4), 'black': ('#1a1a1a', .5, 0), 'soil': ('#3b2a1c', .95, 0),
                'leaf': ('#3f9b3a', .6, 0), 'leaf2': ('#2f7d2c', .6, 0), 'rubber': ('#222222', .8, 0)}[name]
        b.inputs['Base Color'].default_value = col(spec[0]); rough, metal = spec[1], spec[2]
        if name in ('glass', 'water'): b.inputs['Alpha'].default_value = .35
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    _mats[name] = m
    return m

# ---------------- placement frame (for chairs etc.) ----------------
FR = [(0, 0, 0)]  # (ox, oz, ry) in game coords
def place(o, gx, gy, gz, ry=0):
    ox, oz, r0 = FR[-1]
    c, s = math.cos(r0), math.sin(r0)
    # game rotation about +y: x' = x cos + z sin ; z' = -x sin + z cos
    x = ox + gx * c + gz * s; z = oz - gx * s + gz * c
    o.location = (x, -z, gy)
    o.rotation_euler[2] += r0 + ry
    return o

PARTS = []
def _obj(bm, name, m):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    me.materials.append(M(m)); PARTS.append(o); return o

def box(w, h, d, x=0, y=0, z=0, m='#ffffff', bev=.012, seg=2, ry=0, tilt=0):
    """w along x, h up, d along z; (x, y=bottom, z) = centre of the bottom face."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    o = _obj(bm, 'box', m)
    if bev > 0:
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, w / 2.05, h / 2.05, d / 2.05); md.segments = seg; md.limit_method = 'NONE'
    o.rotation_euler[0] = tilt
    return place(o, x, y, z, ry)

def cyl(r, h, x=0, y=0, z=0, m='#ffffff', v=24, r2=None, bev=0, sx=1, sz=1, ry=0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=v, radius1=r, radius2=r if r2 is None else r2, depth=h)
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    bmesh.ops.scale(bm, vec=(sx, sz, 1), verts=bm.verts)
    o = _obj(bm, 'cyl', m)
    if bev > 0:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 2; md.limit_method = 'ANGLE'
    return place(o, x, y, z, ry)

def rod(a, b, r, m='chrome', v=12):
    """cylinder from game point a to game point b"""
    A = Vector((a[0], -a[2], a[1])); Bv = Vector((b[0], -b[2], b[1]))
    ox, oz, r0 = FR[-1]
    bm = bmesh.new(); L = (Bv - A).length
    bmesh.ops.create_cone(bm, cap_ends=True, segments=v, radius1=r, radius2=r, depth=L)
    o = _obj(bm, 'rod', m)
    d = (Bv - A).normalized(); q = Vector((0, 0, 1)).rotation_difference(d)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
    mid = (A + Bv) / 2
    rot = Matrix.Rotation(r0, 4, 'Z'); off = Vector((ox, -oz, 0))
    o.location = rot @ mid + off
    o.rotation_quaternion = (rot.to_quaternion() @ q)
    return o

def sph(rx, ry_, rz, x, y, z, m, sub=2, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    bmesh.ops.scale(bm, vec=(rx, rz, ry_), verts=bm.verts)
    o = _obj(bm, 'sph', m); o.rotation_euler = rot
    return place(o, x, y, z)

def torus(R, r, x, y, z, m, sx=1, sz=1):
    bm = bmesh.new(); segs, rs = 28, 8
    verts = []
    for i in range(segs):
        a = i / segs * 2 * math.pi; row = []
        for j in range(rs):
            b = j / rs * 2 * math.pi
            row.append(bm.verts.new(((R + r * math.cos(b)) * math.cos(a) * sx, (R + r * math.cos(b)) * math.sin(a) * sz, r * math.sin(b))))
        verts.append(row)
    for i in range(segs):
        for j in range(rs):
            bm.faces.new((verts[i][j], verts[(i + 1) % segs][j], verts[(i + 1) % segs][(j + 1) % rs], verts[i][(j + 1) % rs]))
    o = _obj(bm, 'tor', m); return place(o, x, y, z)

def cushion(w, h, d, x, y, z, m, ry=0, tilt=0, puff=.045):
    return box(w, h, d, x, y, z, m, bev=min(puff, h / 2.1), seg=4, ry=ry, tilt=tilt)

ITEMS = {}
def finish(name):
    global PARTS
    dg = bpy.context.evaluated_depsgraph_get()
    objs = []
    for o in PARTS:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        me.transform(o.matrix_world)
        n = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(n); objs.append(n)
        old = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(old)
    PARTS = []
    with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
        bpy.ops.object.join()
    o = objs[0]; o.name = name; o.data.name = name
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    ITEMS[name] = o
    return o

# ---------------- item builders ----------------
def legs4(xs, zs, h, m, r=.025, y=0, taper=None):
    for x in xs:
        for z in zs: cyl(r, h, x, y, z, m, v=12, r2=taper)

def bed(name, w, l, frame, cover, gold=False):
    zc = -.75 + l / 2
    legs4([-w / 2 + .07, w / 2 - .07], [-.75 + .1, -.75 + l - .07], .12, frame, r=.03, taper=.022)
    box(w, .22, l, 0, .1, zc, frame, bev=.025, seg=3)
    box(w + .02, .95, .09, 0, .05, -.75 + .045, frame, bev=.03, seg=3)              # headboard
    cushion(w - .14, .5, .06, 0, .38, -.75 + .1, '#e8e2d6', puff=.03)              # padded panel
    if gold: box(w + .04, .05, .11, 0, 1.0, -.75 + .045, 'gold', bev=.01)
    cushion(w - .06, .22, l - .12, 0, .31, zc + .02, '#fafafa', puff=.06)          # mattress
    dz = l * .64
    cushion(w - .02, .26, dz, 0, .3, -.75 + l - dz / 2 - .03, cover, puff=.07)     # duvet over the front part
    cushion(w, .07, .24, 0, .52, -.75 + l - dz - .03 + .12, '#fafafa', puff=.03)   # folded sheet
    n = 2 if w > 1.2 else 1; pw = .72 if w > 1.8 else .6
    for q in range(n):
        x = (1 if q else -1) * w / 4 if n > 1 else 0
        cushion(pw, .16, .36, x, .5, -.75 + .32, '#ffffff', tilt=-.35, puff=.075)
    cushion(.38, .26, .12, (w / 4 if n > 1 else 0) * 0 + .0, .54, -.75 + .52, cover, tilt=-.3, puff=.05)
    box(w * .9, .02, .45, 0, .56, -.75 + l - .35, cover, bev=.005)                  # throw across the foot
    finish(name)

def kidbed():
    l, w = 1.8, .95; zc = .15
    box(w, .28, l, 0, .02, zc, '#ffd23f', bev=.04, seg=3)
    box(w + .04, .8, .07, 0, 0, -.75 + .035, '#ffd23f', bev=.03, seg=3)
    box(w + .04, .55, .07, 0, 0, zc + l / 2 - .035, '#ffd23f', bev=.03, seg=3)
    for i in range(5): sph(.06, .06, .02, -.3 + i * .15, .62, -.75 + .075, ['#ff7eb6', '#4c8dff', '#7ed957', '#ff6b35', '#b388ff'][i])
    cushion(w - .1, .17, l - .12, 0, .28, zc, '#fafafa', puff=.05)
    cushion(w - .06, .14, 1.1, 0, .36, .4, '#ff7eb6', puff=.06)
    cushion(.5, .12, .28, 0, .44, -.45, '#ffffff', tilt=-.3, puff=.06)
    for x in (-.25, .25): rod((x, .3, -.2), (x, .62, -.2), .018, '#ffd23f')     # guard rail
    rod((-.45 + .45, .62, -.2), (.45, .62, -.2), .02, '#ffd23f')
    rod((w / 2 - .02, .62, -.6), (w / 2 - .02, .62, .45), .025, '#ffd23f')
    for z in (-.5, -.1, .3): rod((w / 2 - .02, .3, z), (w / 2 - .02, .62, z), .018, '#ffd23f')
    sph(.1, .1, .1, -.25, .58, .55, '#c8945a')  # teddy
    sph(.08, .08, .08, -.25, .75, .55, '#c8945a'); sph(.03, .03, .03, -.31, .82, .55, '#c8945a'); sph(.03, .03, .03, -.19, .82, .55, '#c8945a')
    finish('kidbed')

def wardrobe(name, w, doors):
    d, h = .65, 2.2; zc = -.75 + d / 2
    box(w, .08, d - .04, 0, 0, zc - .01, '#5a3a1c', bev=.005)
    box(w, h - .14, d, 0, .08, zc, '#9a6a3c', bev=.012)
    box(w + .06, .06, d + .04, 0, h - .06, zc + .01, '#9a6a3c', bev=.015)
    fz = -.75 + d
    dw = w / doors
    for q in range(doors):
        x = -w / 2 + dw * (q + .5)
        box(dw - .03, h - .26, .025, x, .14, fz + .012, '#9a6a3c', bev=.01)
        box(dw - .2, h - .55, .015, x, .28, fz + .03, '#9a6a3c', bev=.015, seg=3)      # raised panel
        hx = x + (dw / 2 - .08) * (1 if q % 2 == 0 else -1)
        rod((hx, .95, fz + .06), (hx, 1.25, fz + .06), .011, 'gold')
        for yy in (.95, 1.25): rod((hx, yy, fz + .025), (hx, yy, fz + .06), .008, 'gold')
    finish(name)

def desk():
    box(1.2, .045, .6, 0, .72, -.45 + .15, '#c8945a', bev=.012)
    for x in (-.56, .56):
        box(.045, .72, .5, x, 0, -.3, '#5a3a1c', bev=.01)
    box(.4, .5, .5, .35, .2, -.3, '#c8945a', bev=.01)            # drawer unit
    for yy in (.28, .48): box(.36, .16, .01, .35, yy, -.045, '#c8945a', bev=.004); rod((.3, yy + .08, -.03), (.4, yy + .08, -.03), .006, 'chrome')
    box(.18, .015, .14, 0, .765, -.52, 'black', bev=.005)          # monitor foot
    box(.03, .2, .03, 0, .77, -.54, 'black', bev=.005)
    box(.56, .34, .025, 0, .9, -.53, 'black', bev=.008)
    box(.53, .3, .005, 0, .92, -.515, 'screen', bev=0)
    box(.4, .015, .13, 0, .765, -.3, 'black', bev=.004)            # keyboard
    sph(.035, .015, .05, .3, .765, -.3, 'black')
    # office chair
    FR.append((0, .3, math.pi))
    for i in range(5):
        a = i / 5 * 2 * math.pi
        rod((0, .07, 0), (math.cos(a) * .26, .05, math.sin(a) * .26), .018, 'chrome', v=8)
        sph(.03, .03, .03, math.cos(a) * .26, .025, math.sin(a) * .26, 'black')
    cyl(.03, .34, 0, .07, 0, 'chrome', v=12)
    cushion(.46, .09, .45, 0, .42, 0, '#4c8dff', puff=.04)
    cushion(.44, .48, .07, 0, .55, -.2, '#4c8dff', tilt=.12, puff=.035)
    rod((0, .44, -.12), (0, .6, -.2), .015, 'black')
    FR.pop()
    finish('desk')

def lamp():
    box(.45, .5, .4, 0, 0, -.75 + .22, '#7a5230', bev=.015)
    box(.41, .19, .01, 0, .27, -.75 + .42, '#7a5230', bev=.006)
    sph(.018, .018, .012, 0, .36, -.75 + .43, 'gold')
    cyl(.08, .04, 0, .5, -.53, '#e8e2d6', v=20)
    cyl(.07, .16, 0, .54, -.53, '#e8e2d6', v=20, r2=.045, bev=.005)
    cyl(.008, .22, 0, .7, -.53, 'gold', v=8)
    cyl(.2, .26, 0, .84, -.53, '#fff3c4', v=28, r2=.13)
    box(.16, .03, .12, -.08, .5, -.75 + .3, '#1d3557', bev=.006)   # a book
    finish('lamp')

def toilet():
    box(.42, .38, .2, 0, .42, -.4 - .0, '#ffffff', bev=.04, seg=3)          # tank
    box(.44, .04, .22, 0, .8, -.4, '#ffffff', bev=.012)
    cyl(.03, .012, 0, .84, -.4, 'chrome', v=16)
    cyl(.13, .25, 0, 0, .0, '#ffffff', v=28, r2=.17, sz=1.25)                # foot
    cyl(.19, .17, 0, .25, .02, '#ffffff', v=28, r2=.2, sz=1.25, bev=.02)     # bowl
    torus(.15, .025, 0, .44, .02, '#f2f2f2', sx=1, sz=1.28)                  # seat
    box(.36, .02, .1, 0, .42, -.26, '#f2f2f2', bev=.006)
    box(.34, .38, .03, 0, .44, -.3, '#f2f2f2', bev=.012, tilt=-.12)          # lid open, leaning on the tank
    finish('toilet')

def shower():
    box(C, .08, C, 0, 0, 0, '#ffffff', bev=.02)
    cyl(.05, .005, .2, .08, .2, 'chrome', v=16)
    box(C, 1.95, .012, 0, .08, C / 2 - .01, 'glass', bev=0)
    box(.012, 1.95, C, C / 2 - .01, .08, 0, 'glass', bev=0)
    for a, b in [((-C / 2, 2.03, C / 2 - .01), (C / 2, 2.03, C / 2 - .01)), ((C / 2 - .01, 2.03, -C / 2), (C / 2 - .01, 2.03, C / 2)),
                 ((C / 2 - .01, .08, C / 2 - .01), (C / 2 - .01, 2.03, C / 2 - .01))]:
        rod(a, b, .012, 'chrome', v=8)
    rod((-.5, .9, -.66), (-.5, 2.0, -.66), .014, 'chrome')
    rod((-.5, 2.0, -.66), (-.5, 2.05, -.5), .014, 'chrome')
    cyl(.12, .02, -.5, 2.02, -.48, 'chrome', v=24)
    box(.14, .14, .04, -.5, 1.0, -.67, 'chrome', bev=.02)
    box(1.36, .02, .02, 0, .08, -C / 2 + .02, '#e8e2d6', bev=0)
    finish('shower')

def basin():
    cyl(.09, .78, 0, 0, -.5, '#ffffff', v=20, r2=.065)
    box(.6, .16, .45, 0, .76, -.38, '#ffffff', bev=.06, seg=4)
    box(.46, .02, .3, 0, .9, -.36, 'water', bev=.0)
    rod((0, .92, -.56), (0, 1.04, -.56), .015, 'chrome'); rod((0, 1.04, -.56), (0, 1.04, -.46), .013, 'chrome')
    box(.04, .02, .1, .1, .94, -.56, 'chrome', bev=.005)
    box(.58, .74, .03, 0, 1.14, -.735, '#6b4428', bev=.01)
    box(.52, .68, .01, 0, 1.17, -.715, 'mirror', bev=0)
    finish('basin')

def bathtub():
    w, d, h, t = C, .8, .55, .08
    box(w, .1, d, 0, 0, 0, '#ffffff', bev=.03)
    box(w, h, t, 0, 0, -d / 2 + t / 2, '#ffffff', bev=.035, seg=3)
    box(w, h, t, 0, 0, d / 2 - t / 2, '#ffffff', bev=.035, seg=3)
    box(t, h, d, -w / 2 + t / 2, 0, 0, '#ffffff', bev=.035, seg=3)
    box(t, h, d, w / 2 - t / 2, 0, 0, '#ffffff', bev=.035, seg=3)
    box(w - .14, .3, d - .14, 0, .1, 0, '#ffffff', bev=.04)
    box(w - .15, .02, d - .15, 0, .44, 0, 'water', bev=0)
    rod((-w / 2 + .04, .55, 0), (-w / 2 + .04, .72, 0), .02, 'chrome'); rod((-w / 2 + .04, .72, 0), (-w / 2 + .16, .72, 0), .018, 'chrome')
    for z in (-.12, .12): cyl(.025, .04, -w / 2 + .04, .55, z, 'chrome', v=12)
    cushion(.3, .1, .3, -w / 2 + .2, .5, 0, '#fafafa', puff=.04)   # towel
    finish('bathtub')

def stove():
    z = -.3
    box(.75, .06, .6, 0, 0, z - .02, 'black', bev=.005)
    box(.75, .84, .65, 0, .06, z, '#f2f2f2', bev=.012)
    box(.75, .025, .65, 0, .9, z, '#222222', bev=.006)
    for x, zz in [(-.18, -.45), (.18, -.45), (-.18, -.15), (.18, -.15)]:
        torus(.07, .008, x, .93, zz, 'steel'); torus(.035, .007, x, .93, zz, 'steel')
    box(.6, .42, .015, 0, .2, .03, 'screen', bev=.01)
    rod((-.25, .7, .06), (.25, .7, .06), .012, 'chrome')
    for x in (-.25, .25): rod((x, .7, .03), (x, .7, .06), .008, 'chrome')
    for i in range(4): cyl(.025, .03, -.27 + i * .18, .8, .025, 'black', v=14).rotation_euler[0] = math.pi / 2
    box(.75, .05, .03, 0, .9, -.62, 'steel', bev=.005)
    finish('stove')

def fridge():
    z = -.3
    box(.8, 1.85, .66, 0, 0, z - .02, '#d8dde2', bev=.02)
    box(.785, 1.1, .04, 0, .72, .03, '#d8dde2', bev=.012)
    box(.785, .66, .04, 0, .03, .03, '#d8dde2', bev=.012)
    rod((.33, 1.0, .08), (.33, 1.6, .08), .013, '#9aa2aa')
    rod((.33, .25, .08), (.33, .6, .08), .013, '#9aa2aa')
    for (a, b) in [((.33, 1.0, .05), (.33, 1.0, .08)), ((.33, 1.6, .05), (.33, 1.6, .08)), ((.33, .25, .05), (.33, .25, .08)), ((.33, .6, .05), (.33, .6, .08))]:
        rod(a, b, .009, '#9aa2aa')
    box(.18, .26, .01, -.2, 1.2, .05, 'black', bev=.01)
    finish('fridge')

def counter():
    z = -.32
    box(C - .02, .1, .55, 0, 0, z - .03, 'black', bev=.004)
    box(C, .74, .6, 0, .1, z, '#ffffff', bev=.008)
    for i in range(2):
        x = -C / 4 + i * C / 2
        box(C / 2 - .03, .66, .02, x, .14, z + .3, '#ffffff', bev=.008)
        rod((x - .12, .74, z + .33), (x + .12, .74, z + .33), .008, 'chrome')
    box(C + .02, .05, .64, 0, .84, z, '#5a6470', bev=.01)
    box(.46, .02, .36, -.25, .875, -.35, 'steel', bev=.01)
    box(.4, .02, .3, -.25, .86, -.35, 'black', bev=.0)
    rod((-.25, .89, -.58), (-.25, 1.15, -.58), .016, 'chrome'); rod((-.25, 1.15, -.58), (-.25, 1.12, -.42), .013, 'chrome')
    box(.06, .03, .02, -.13, .89, -.58, 'chrome', bev=.005)
    box(.3, .02, .22, .32, .89, -.3, '#c8945a', bev=.008)            # chopping board
    cyl(.06, .18, .42, .89, -.52, '#ff6b35', v=16)                   # jar
    finish('counter')

def chair(x, z, ry, seat, frame, w=.42):
    FR.append((x, z, ry))
    for a in (-w / 2 + .03, w / 2 - .03):
        for b in (-w / 2 + .03, w / 2 - .03):
            cyl(.02, .45, a, 0, b, frame, v=10, r2=.016)
    box(w, .04, w, 0, .43, 0, frame, bev=.01)
    cushion(w - .04, .05, w - .04, 0, .47, .01, seat, puff=.02)
    for a in (-w / 2 + .03, w / 2 - .03): rod((a, .45, -w / 2 + .03), (a, .95, -w / 2 + .01), .018, frame)
    box(w - .02, .16, .03, 0, .75, -w / 2 + .02, frame, bev=.01)
    box(w - .02, .05, .025, 0, .58, -w / 2 + .02, frame, bev=.008)
    FR.pop()

def dining():
    box(1.2, .05, .8, 0, .72, 0, '#9a6a3c', bev=.015)
    box(1.08, .08, .68, 0, .64, 0, '#5a3a1c', bev=.005)
    for x in (-.52, .52):
        for z in (-.32, .32): cyl(.03, .64, x, 0, z, '#5a3a1c', v=12, r2=.022)
    for x, z, f in [(-.3, -.6, 0), (.3, -.6, 0), (-.3, .6, 1), (.3, .6, 1)]: chair(x, z, math.pi if f else 0, '#c8945a', '#c8945a', w=.38)
    cyl(.12, .04, 0, .77, 0, '#ffffff', v=24); sph(.05, .05, .05, -.03, .81, 0, '#ff6b35'); sph(.05, .05, .05, .04, .81, .03, '#7ed957')
    finish('dining')

def dining6():
    box(2.1, .06, 1.0, 0, .72, 0, '#7a5230', bev=.02)
    box(1.96, .08, .86, 0, .64, 0, '#4a3020', bev=.005)
    for x in (-.95, .95):
        for z in (-.42, .42): cyl(.035, .64, x, 0, z, '#4a3020', v=12, r2=.025)
    for x in (-.6, .6): chair(x, -.75, 0, '#c8945a', '#c8945a'); chair(x, .75, math.pi, '#c8945a', '#c8945a')
    chair(-1.35, 0, -math.pi / 2, '#c8945a', '#c8945a'); chair(1.35, 0, math.pi / 2, '#c8945a', '#c8945a')
    for x in (-.4, .4): cyl(.03, .02, x, .78, 0, 'gold', v=12); cyl(.012, .25, x, .8, 0, '#fafafa', v=8)
    cyl(.16, .05, 0, .78, 0, '#ffffff', v=24)
    finish('dining6')

def sofa():
    w = C
    for x in (-w / 2 + .08, w / 2 - .08):
        for z in (-.3, .3): cyl(.025, .1, x, 0, z, '#5a3a1c', v=10, r2=.018)
    box(w, .3, .8, 0, .1, 0, '#2e7d6b', bev=.04, seg=3)
    box(w, .45, .2, 0, .35, -.3, '#2e7d6b', bev=.06, seg=3)
    for x in (-w / 2 + .1, w / 2 - .1): cushion(.2, .26, .8, x, .38, 0, '#276b5c', puff=.08)
    sw = (w - .4) / 2
    for i in range(2):
        x = -sw / 2 - .005 + i * (sw + .01)
        cushion(sw, .14, .6, x, .38, .07, '#2e7d6b', puff=.06)
        cushion(sw, .42, .16, x, .48, -.16, '#2e7d6b', tilt=.16, puff=.07)
    cushion(.3, .3, .1, -.3, .52, -.06, '#ffd23f', tilt=.25, puff=.06)
    cushion(.28, .28, .1, .32, .52, -.06, '#e8e2d6', tilt=.25, ry=-.15, puff=.06)
    finish('sofa')

def tv():
    box(1.3, .4, .4, 0, .06, -.55, '#5a3a1c', bev=.012)
    for x in (-.6, .6):
        for z in (-.7, -.4): cyl(.02, .06, x, 0, z, 'black', v=8)
    for i in range(3):
        x = -.43 + i * .43
        box(.41, .32, .012, x, .1, -.345, '#5a3a1c', bev=.006)
        sph(.015, .015, .01, x, .28, -.336, 'gold')
    box(.3, .02, .2, 0, .46, -.56, 'black', bev=.005)
    box(.05, .08, .04, 0, .47, -.6, 'black', bev=.005)
    box(1.15, .66, .04, 0, .52, -.6, '#111111', bev=.008)
    box(1.11, .62, .005, 0, .54, -.578, 'screen', bev=0)
    box(.12, .08, .09, .5, .46, -.5, '#7ed957', bev=.01)   # small plant pot
    sph(.07, .09, .07, .5, .58, -.5, 'leaf')
    finish('tv')

def coffee():
    box(.9, .045, .55, 0, .36, 0, '#9a6a3c', bev=.015)
    box(.8, .02, .45, 0, .1, 0, '#9a6a3c', bev=.006)
    for x in (-.4, .4):
        for z in (-.22, .22): cyl(.022, .36, x, 0, z, '#5a3a1c', v=10, r2=.018)
    cyl(.1, .06, .2, .405, 0, '#ff6b35', v=20, r2=.13)
    box(.22, .04, .16, -.2, .405, .02, '#1d3557', bev=.004); box(.2, .03, .15, -.2, .445, .02, '#ffd23f', bev=.004, ry=.2)
    box(.25, .05, .18, .1, .12, 0, '#b388ff', bev=.004)
    finish('coffee')

def plant():
    cyl(.17, .34, 0, 0, 0, '#c45a3a', v=24, r2=.21, bev=.0)
    torus(.205, .025, 0, .34, 0, '#c45a3a')
    cyl(.18, .02, 0, .31, 0, 'soil', v=20)
    import random; rnd = random.Random(4)
    for i in range(22):
        a = i / 22 * 2 * math.pi + rnd.uniform(-.2, .2); tilt = rnd.uniform(.35, 1.05); L = rnd.uniform(.28, .5)
        x = math.cos(a) * math.sin(tilt) * L * .6; z = math.sin(a) * math.sin(tilt) * L * .6; y = .33 + math.cos(tilt) * L * .6 + .1
        # leaf as a flattened ellipsoid pointing outwards
        sph(.05, .012, L * .55, x, y, z, 'leaf' if i % 3 else 'leaf2', sub=2, rot=(math.pi / 2 - tilt, 0, a + math.pi / 2))
    for i in range(5):
        a = i / 5 * 2 * math.pi
        rod((0, .32, 0), (math.cos(a) * .08, .55, math.sin(a) * .08), .008, 'leaf2', v=6)
    finish('plant')

def piano():
    z = -.35
    box(1.3, .08, .6, 0, 0, z, '#111111', bev=.01)
    box(1.3, 1.15, .4, 0, 0, z - .1, '#111111', bev=.015)
    box(1.34, .05, .44, 0, 1.15, z - .1, '#111111', bev=.015)
    for x in (-.62, .62): box(.06, .7, .5, x, .05, z + .03, '#111111', bev=.01)
    box(1.18, .06, .2, 0, .66, z + .17, '#111111', bev=.008)
    box(1.16, .025, .17, 0, .72, z + .18, '#fafafa', bev=.003)
    for i in range(36):
        if i % 7 in (2, 6): continue
        box(.016, .02, .1, -.56 + i * .032, .745, z + .14, '#111111', bev=.002)
    box(1.18, .2, .03, 0, .76, z + .04, '#111111', bev=.008, tilt=-.15)
    for x in (-.08, 0, .08): box(.03, .015, .08, x, .04, z + .28, 'gold', bev=.004)
    cyl(.04, .06, .45, 1.2, z - .1, 'gold', v=12); cyl(.012, .12, .45, 1.26, z - .1, '#fafafa', v=8)
    # stool
    box(.5, .06, .32, 0, .45, .3, '#111111', bev=.02)
    cushion(.48, .05, .3, 0, .5, .3, '#1d3557', puff=.02)
    for x in (-.21, .21):
        for zz in (.18, .42): cyl(.02, .45, x, 0, zz, '#111111', v=8)
    finish('piano')

GOODS = ['#ff6b35', '#4c8dff', '#ffd23f', '#22a447', '#ff7eb6', '#b388ff']
def shelves():
    w, d = 1.4, .45; z = -.75 + d / 2
    for x in (-w / 2 + .03, w / 2 - .03): box(.05, 1.9, d, x, 0, z, '#8a96a8', bev=.008)
    box(w, .02, .01, 0, 0, z - d / 2, '#8a96a8', bev=0)
    box(w, 1.85, .02, 0, .02, z - d / 2 + .01, '#dfe4ea', bev=0)
    box(w, .04, d, 0, 1.88, z, '#8a96a8', bev=.008)
    for r in range(4):
        y = .1 + r * .45
        box(w - .06, .03, d, 0, y, z, '#dfe4ea', bev=.005)
        for q in range(5):
            c = GOODS[(q + r * 2) % 6]; hgt = .18 + ((q * 7 + r * 3) % 3) * .05; x = -w / 2 + .2 + q * .25
            if (q + r) % 2: cyl(.07, hgt, x, y + .03, z + .02, c, v=16)
            else: box(.17, hgt, .22, x, y + .03, z + .02, c, bev=.01)
            box(.08, .03, .005, x, y + .0, z + d / 2 + .003, '#ffffff', bev=0)
    finish('shelves')

def cashier():
    box(1.4, .9, .6, 0, 0, -.2, '#1d3557', bev=.02)
    box(1.5, .05, .7, 0, .9, -.2, '#e9e6dc', bev=.012)
    box(1.4, .1, .01, 0, .4, .105, '#ffd23f', bev=0)
    box(.4, .1, .3, .35, .95, -.3, 'black', bev=.01)
    box(.36, .26, .03, .35, 1.05, -.42, 'black', bev=.01, tilt=-.2)
    box(.32, .2, .005, .35, 1.08, -.4, 'screen', bev=0, tilt=-.2)
    box(.3, .03, .3, -.4, .95, -.15, '#888888', bev=.006)
    box(.08, .12, .06, -.1, .95, -.35, 'black', bev=.01)
    finish('cashier')

def display():
    w, d = 2.6, .85
    box(w, .78, d, 0, 0, 0, '#c8945a', bev=.012)
    box(w + .02, .03, d + .02, 0, .78, 0, '#5a3a1c', bev=.006)
    box(w - .01, .4, d - .01, 0, .81, 0, 'glass', bev=0)
    for zz in (-d / 2, d / 2): box(w + .02, .03, .03, 0, 1.2, zz, '#5a3a1c', bev=.006)
    for xx in (-w / 2, w / 2): box(.03, .03, d, xx, 1.2, 0, '#5a3a1c', bev=.006)
    for x in (-w / 2, w / 2):
        for z in (-d / 2, d / 2): rod((x, .8, z), (x, 1.2, z), .012, 'chrome', v=8)
    for q, c in enumerate(['#ff6b35', '#ffd23f', '#4c8dff', '#ff7eb6', '#22a447', '#b388ff', '#e63e5c']):
        x = -w / 2 + .25 + q * .35; zz = .15 if q % 2 else -.12
        if q % 3 == 0: sph(.09, .08, .09, x, .89, zz, c)
        else: box(.2, .16, .2, x, .81, zz, c, bev=.02)
    finish('display')

def pstand():
    box(1.2, .12, 1.2, 0, 0, 0, '#ffffff', bev=.02)
    for y, hw in [(.6, .45), (.9, .3), (1.2, .15)]: cyl(hw * 1.25, .04, 0, y - .04, 0, '#e9e6dc', v=32, bev=.01)
    cyl(.06, 1.2, 0, 0, 0, 'chrome', v=12)
    for q in range(6):
        a = q / 6 * 2 * math.pi; box(.16, .2, .16, math.cos(a) * .42, .6, math.sin(a) * .42, GOODS[q], bev=.015)
    for q in range(4):
        a = q / 4 * 2 * math.pi + .4; cyl(.06, .18, math.cos(a) * .24, .9, math.sin(a) * .24, GOODS[(q + 2) % 6], v=14)
    sph(.1, .12, .1, 0, 1.3, 0, '#e63e5c')
    finish('pstand')

def cstand():
    w = 1.5
    for x in (-w / 2, w / 2):
        rod((x, 0, 0), (x, 1.62, 0), .025, '#9aa2aa'); box(.08, .04, .6, x, 0, 0, '#9aa2aa', bev=.01)
        for zz in (-.27, .27): cyl(.03, .03, x, -.0, zz, 'rubber', v=8)
    rod((-w / 2, 1.6, 0), (w / 2, 1.6, 0), .018, 'chrome')
    for q, c in enumerate(['#ff6b35', '#4c8dff', '#ffd23f', '#22a447', '#ff7eb6', '#1d3557', '#e63e5c']):
        x = -w / 2 + .2 + q * .18
        rod((x, 1.6, 0), (x, 1.5, 0), .006, 'chrome', v=6)
        rod((x, 1.5, -.2), (x, 1.5, .2), .006, 'chrome', v=6)
        box(.04, .62, .46, x, .86, 0, c, bev=.015)
        box(.04, .14, .58, x, 1.34, 0, c, bev=.02)
    finish('cstand')

def roundt():
    cyl(.55, .04, 0, .72, 0, '#ffffff', v=40, bev=.012)
    cyl(.035, .7, 0, .02, 0, '#5a3a1c', v=12)
    cyl(.24, .03, 0, 0, 0, '#5a3a1c', v=28, r2=.2)
    cyl(.05, .12, 0, .76, 0, '#ff7eb6', v=14, r2=.035)
    sph(.05, .05, .05, 0, .92, 0, '#ffd23f')
    for sd in (-1, 1): chair(0, sd * .82, math.pi if sd > 0 else 0, '#ffd23f', '#ffd23f', w=.4)
    finish('roundt')

for f in [lambda: bed('single', 1.0, 2.05, '#c8945a', '#7ed957'), lambda: bed('bed', 1.6, 2.1, '#7a5230', '#4c8dff'),
          lambda: bed('king', 2.0, 2.2, '#4a3020', '#b388ff', gold=True), kidbed,
          lambda: wardrobe('wardrobe', 1.5, 2), lambda: wardrobe('wardrobe2', 2.4, 3), desk, lamp, toilet, shower, basin, bathtub,
          stove, fridge, counter, dining, dining6, sofa, tv, coffee, plant, piano, shelves, cashier, display, pstand, cstand, roundt]:
    f()

# lay them out in a row (for the preview render); the game re-centres each one
names = list(ITEMS)
for o in ITEMS.values(): o.location = (0, 0, 0)

bpy.ops.export_scene.gltf(filepath=os.path.abspath(OUT), export_format='GLB', export_apply=True, export_yup=True,
                          export_image_format='JPEG', export_jpeg_quality=80, export_materials='EXPORT')
print('exported', len(ITEMS), 'items to', OUT, os.path.getsize(OUT), 'bytes')
for n in names:
    me = ITEMS[n].data; print(f'  {n}: {len(me.polygons)} faces')
