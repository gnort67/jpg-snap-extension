"""
generate_icons.py
Generates all required icon sizes for the Save Image as JPG extension.
Run: python generate_icons.py
Requires: pip install Pillow
"""

import os
import math
from PIL import Image, ImageDraw

def draw_squircle(draw, size, fill, outline=None, n=4.0):
    """Draw a superellipse (squircle) path."""
    cx, cy = size / 2, size / 2
    r = size * 0.42
    points = []
    steps = 360
    for i in range(steps + 1):
        angle = 2 * math.pi * i / steps
        cos_a = math.cos(angle)
        sin_a = math.sin(angle)
        x = cx + r * math.copysign(abs(cos_a) ** (2/n), cos_a)
        y = cy + r * math.copysign(abs(sin_a) ** (2/n), sin_a)
        points.append((x, y))
    draw.polygon(points, fill=fill)

def make_icon(size):
    scale = 4  # supersampling
    s = size * scale

    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Background squircle — MD3 primary blue
    bg_color = (21, 101, 192, 255)   # #1565C0
    draw_squircle(draw, s, bg_color)

    # Inner image frame icon (simplified Material "image" icon)
    pad   = int(s * 0.20)
    frame = int(s * 0.04)
    fc    = (255, 255, 255, 230)   # white, slightly transparent

    # Frame rectangle
    draw.rounded_rectangle(
        [pad, pad, s - pad, s - pad],
        radius=int(s * 0.06),
        outline=fc,
        width=frame
    )

    # Sun / mountain inside image icon
    sun_r  = int(s * 0.09)
    sun_cx = int(s * 0.35)
    sun_cy = int(s * 0.40)
    draw.ellipse(
        [sun_cx - sun_r, sun_cy - sun_r, sun_cx + sun_r, sun_cy + sun_r],
        fill=fc
    )

    # Mountain triangle
    mt_points = [
        (int(s * 0.28), int(s * 0.68)),
        (int(s * 0.52), int(s * 0.44)),
        (int(s * 0.76), int(s * 0.68)),
    ]
    draw.polygon(mt_points, fill=fc)

    # "JPG" label at bottom
    # We'll draw a small rounded rectangle badge instead of text (no font needed)
    badge_y1 = int(s * 0.70)
    badge_y2 = int(s * 0.82)
    badge_x1 = int(s * 0.30)
    badge_x2 = int(s * 0.70)
    badge_color = (255, 255, 255, 255)
    draw.rounded_rectangle(
        [badge_x1, badge_y1, badge_x2, badge_y2],
        radius=int(s * 0.04),
        fill=badge_color
    )
    # Blue dot inside badge
    dot_r = int(s * 0.04)
    dot_cx = s // 2
    dot_cy = (badge_y1 + badge_y2) // 2
    draw.ellipse(
        [dot_cx - dot_r, dot_cy - dot_r, dot_cx + dot_r, dot_cy + dot_r],
        fill=bg_color
    )

    # Downsample
    img = img.resize((size, size), Image.LANCZOS)
    return img

def main():
    os.makedirs("icons", exist_ok=True)
    sizes = [16, 32, 48, 128]
    for size in sizes:
        icon = make_icon(size)
        path = f"icons/icon{size}.png"
        icon.save(path, "PNG")
        print(f"  Created {path} ({size}x{size})")
    print("\nAll icons generated successfully!")

if __name__ == "__main__":
    main()
