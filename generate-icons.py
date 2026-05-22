#!/usr/bin/env python3
"""Generate Tab Group Manager extension icons"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size):
    """Create icon at specified size"""
    # Create image with transparency
    img = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)

    # Scale factors
    scale = size / 128.0

    # Tab rectangles (with opacity)
    tabs = [
        (35, 25, 93, 41, (66, 133, 244, 153)),   # Blue tab at 60% opacity (0.6 * 255 = 153)
        (40, 38, 98, 54, (147, 51, 234, 166)),   # Purple tab at 65% opacity
        (45, 51, 103, 67, (245, 158, 11, 179)),  # Orange tab at 70% opacity
    ]

    for x1, y1, x2, y2, color in tabs:
        draw.rounded_rectangle(
            [(x1 * scale, y1 * scale), (x2 * scale, y2 * scale)],
            radius=3 * scale,
            fill=color
        )

    # Keyboard symbol background
    draw.rounded_rectangle(
        [(15 * scale, 75 * scale), (45 * scale, 105 * scale)],
        radius=4 * scale,
        fill=(51, 51, 51, 31)  # 12% opacity
    )

    # Command symbol - try to use system font or fallback
    try:
        # Try to find a suitable font
        font_size = int(20 * scale)
        try:
            font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
        except:
            try:
                font = ImageFont.truetype("/Library/Fonts/Arial.ttf", font_size)
            except:
                font = ImageFont.load_default()

        # Draw command symbol
        text = "⌘"

        # Get text bounding box for centering
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]

        x = 30 * scale - text_width / 2
        y = 90 * scale - text_height / 2 - bbox[1]

        draw.text((x, y), text, fill=(51, 51, 51, 204), font=font)  # 80% opacity
    except Exception as e:
        print(f"Warning: Could not draw text at size {size}: {e}")
        # Draw a simple keyboard symbol as fallback (small rectangle)
        kx, ky = 25 * scale, 87 * scale
        kw, kh = 10 * scale, 6 * scale
        draw.rectangle([(kx, ky), (kx + kw, ky + kh)], fill=(51, 51, 51, 204))

    return img

def main():
    """Generate all icon sizes"""
    # Create icons directory if it doesn't exist
    icons_dir = "icons"
    os.makedirs(icons_dir, exist_ok=True)

    # Generate standard extension sizes
    sizes = [16, 48, 128]

    for size in sizes:
        print(f"Generating {size}x{size} icon...")
        icon = create_icon(size)
        icon.save(f"{icons_dir}/icon{size}.png", "PNG")

    print("✓ All icons generated successfully!")
    print("\nGenerated files:")
    for size in sizes:
        print(f"  - icons/icon{size}.png")

if __name__ == "__main__":
    main()
