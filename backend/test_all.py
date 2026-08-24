import subprocess, json, os, sys

CURL = r"C:\Windows\System32\curl.exe"
BASE = "http://localhost:8001"
IMG = "test_image.jpg"

tests = [
    ("Compression", "/api/compression/compress", [("file", f"@{IMG}"), ("quality", "70")]),
    ("Resize", "/api/resize/resize", [("file", f"@{IMG}"), ("width", "200"), ("height", "150")]),
    ("Crop Center", "/api/crop/crop-center", [("file", f"@{IMG}"), ("size", "100")]),
    ("Convert PNG", "/api/conversion/convert-to", [("file", f"@{IMG}"), ("output_format", "png")]),
    ("Filter Sepia", "/api/editing/filter-sepia", [("file", f"@{IMG}")]),
    ("Filter Grayscale", "/api/editing/filter-grayscale", [("file", f"@{IMG}")]),
    ("Background Remove", "/api/background/remove", [("file", f"@{IMG}")]),
    ("Sharpen", "/api/enhancement/sharpen", [("file", f"@{IMG}"), ("strength", "50")]),
    ("Denoise", "/api/enhancement/denoise", [("file", f"@{IMG}"), ("strength", "30")]),
    ("HDR", "/api/enhancement/hdr", [("file", f"@{IMG}"), ("strength", "50")]),
    ("Upscale", "/api/enhancement/upscale", [("file", f"@{IMG}"), ("factor", "2")]),
    ("Palette", "/api/color/extract-palette", [("file", f"@{IMG}"), ("num_colors", "3")]),
    ("Hue", "/api/color/hue", [("file", f"@{IMG}"), ("shift", "45")]),
    ("Temperature", "/api/color/temperature", [("file", f"@{IMG}"), ("amount", "50")]),
    ("Grayscale", "/api/color/grayscale", [("file", f"@{IMG}")]),
    ("Invert", "/api/color/invert", [("file", f"@{IMG}")]),
    ("Sepia Color", "/api/color/sepia", [("file", f"@{IMG}"), ("amount", "80")]),
    ("Auto Color", "/api/color/auto-color", [("file", f"@{IMG}")]),
    ("Auto Contrast", "/api/color/auto-contrast", [("file", f"@{IMG}")]),
    ("Border", "/api/editing/border", [("file", f"@{IMG}"), ("width", "15"), ("color", "#ff0000")]),
    ("Shadow Drop", "/api/editing/shadow-drop", [("file", f"@{IMG}"), ("blur", "10")]),
    ("Shadow Glow", "/api/editing/shadow-glow", [("file", f"@{IMG}"), ("blur", "15")]),
    ("Round Corners", "/api/editing/round-corners", [("file", f"@{IMG}"), ("radius", "25")]),
    ("Round Circle", "/api/editing/round-corners-circle", [("file", f"@{IMG}")]),
    ("Meme", "/api/editing/meme", [("file", f"@{IMG}"), ("top_text", "HELLO"), ("bottom_text", "WORLD")]),
    ("Text Overlay", "/api/editing/text", [("file", f"@{IMG}"), ("text", "Test"), ("color", "#00ff00")]),
    ("Focus", "/api/editing/focus", [("file", f"@{IMG}"), ("radius", "25"), ("blur_amount", "10")]),
    ("Tilt Shift", "/api/editing/tilt-shift", [("file", f"@{IMG}"), ("strength", "10")]),
    ("Collage", "/api/editing/collage", [("file", f"@{IMG}"), ("layout", "2x2")]),
    ("Metadata", "/api/metadata/read-exif", [("file", f"@{IMG}")]),
    ("Strip EXIF", "/api/metadata/strip-exif", [("file", f"@{IMG}")]),
    ("Set DPI", "/api/metadata/set-dpi", [("file", f"@{IMG}"), ("dpi", "300")]),
    ("Watermark", "/api/watermark/text", [("file", f"@{IMG}"), ("text", "PixelTools"), ("position", "center")]),
    ("Watermark Tile", "/api/watermark/text-tile", [("file", f"@{IMG}"), ("text", "PixelTools")]),
    ("Watermark TL", "/api/watermark/text-top-left", [("file", f"@{IMG}"), ("text", "TL")]),
    ("Adjust", "/api/editing/adjust", [("file", f"@{IMG}"), ("brightness", "20"), ("contrast", "10")]),
    ("Filter Vintage", "/api/editing/filter-vintage", [("file", f"@{IMG}")]),
    ("Filter Dramatic", "/api/editing/filter-dramatic", [("file", f"@{IMG}")]),
    ("Filter Warm", "/api/editing/filter-warm", [("file", f"@{IMG}")]),
    ("Filter Cool", "/api/editing/filter-cool", [("file", f"@{IMG}")]),
]

passed = 0
failed = 0
errors = []

for name, route, fields in tests:
    args = [CURL, "-s", "-X", "POST", f"{BASE}{route}"]
    for key, val in fields:
        args += ["-F", f"{key}={val}"]
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=30, cwd=os.path.dirname(os.path.abspath(__file__)))
        out = r.stdout.strip()
        data = json.loads(out)
        if data.get("success"):
            passed += 1
            print(f"  PASS: {name}")
        else:
            failed += 1
            err = data.get("error", {}).get("message", "unknown")
            errors.append(f"{name}: {err}")
            print(f"  FAIL: {name} - {err}")
    except json.JSONDecodeError:
        failed += 1
        errors.append(f"{name}: invalid JSON: {r.stdout[:100]}")
        print(f"  FAIL: {name} - invalid response")
    except Exception as e:
        failed += 1
        errors.append(f"{name}: {e}")
        print(f"  FAIL: {name} - {e}")

print(f"\n{'='*50}")
print(f"RESULTS: {passed}/{len(tests)} passed, {failed} failed")
if errors:
    print("\nFailures:")
    for e in errors:
        print(f"  - {e}")
