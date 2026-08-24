from PIL import Image, ImageDraw
import os

img = Image.new('RGB', (400, 300), (124, 92, 255))
d = ImageDraw.Draw(img)
d.rectangle([50, 50, 350, 250], fill=(34, 211, 238))
d.text((120, 130), 'TEST IMAGE', fill='white')
img.save('test_image.jpg', quality=90)
print(f'Created test_image.jpg - {os.path.getsize("test_image.jpg")} bytes')
