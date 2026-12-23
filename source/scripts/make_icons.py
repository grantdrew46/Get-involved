"""Draws the app icons (violet field, orange speech bubble with a check) with cairo."""
import math, os, sys
import cairocffi as cairo

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
VIOLET = (0x4b / 255, 0x2b / 255, 0xd6 / 255)
ORANGE = (1.0, 0x6a / 255, 0x2b / 255)
INK = (0x1d / 255, 0x0d / 255, 0x03 / 255)


def rounded(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def draw(size, name, field='full', scale=1.0):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    c = cairo.Context(s)
    W = float(size)
    c.set_source_rgb(*VIOLET)
    if field == 'full':
        c.rectangle(0, 0, W, W)
    else:
        rounded(c, 0, 0, W, W, W * 0.22)
    c.fill()
    c.translate(W / 2, W / 2)
    c.scale(scale, scale)
    c.translate(-W / 2, -W / 2)
    # bubble with a tail at lower left
    c.set_source_rgb(*ORANGE)
    rounded(c, 0.2 * W, 0.23 * W, 0.6 * W, 0.43 * W, 0.1 * W)
    c.fill()
    c.move_to(0.31 * W, 0.6 * W)
    c.line_to(0.29 * W, 0.8 * W)
    c.line_to(0.47 * W, 0.64 * W)
    c.close_path()
    c.fill()
    # check mark
    c.set_source_rgb(*INK)
    c.set_line_width(0.06 * W)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(0.365 * W, 0.45 * W)
    c.line_to(0.46 * W, 0.545 * W)
    c.line_to(0.645 * W, 0.36 * W)
    c.stroke()
    s.write_to_png(os.path.join(OUT, name))


draw(512, 'icon-512.png', field='rounded')
draw(192, 'icon-192.png', field='rounded')
draw(512, 'maskable-512.png', field='full', scale=0.82)
draw(180, 'apple-touch-icon.png', field='full', scale=0.92)
draw(64, 'favicon-64.png', field='rounded')
print(sorted(os.listdir(OUT)))
