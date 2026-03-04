from PIL import Image
import os

# Load the logo
logo_path = '/home/ubuntu/solar-exit-quiz/client/public/images/logo-dark.png'
img = Image.open(logo_path)

# Convert to RGBA if not already
if img.mode != 'RGBA':
    img = img.convert('RGBA')

# Create favicon sizes
sizes = [(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (180, 180), (192, 192), (512, 512)]

# Save as ICO for favicon
favicon_sizes = [(16, 16), (32, 32), (48, 48)]
favicon_images = []
for size in favicon_sizes:
    resized = img.resize(size, Image.Resampling.LANCZOS)
    favicon_images.append(resized)

# Save favicon.ico
favicon_images[0].save(
    '/home/ubuntu/solar-exit-quiz/client/public/favicon.ico',
    format='ICO',
    sizes=[(16, 16), (32, 32), (48, 48)],
    append_images=favicon_images[1:]
)

# Save apple-touch-icon (180x180)
apple_icon = img.resize((180, 180), Image.Resampling.LANCZOS)
apple_icon.save('/home/ubuntu/solar-exit-quiz/client/public/apple-touch-icon.png', format='PNG')

# Save larger icons for PWA
icon_192 = img.resize((192, 192), Image.Resampling.LANCZOS)
icon_192.save('/home/ubuntu/solar-exit-quiz/client/public/icon-192.png', format='PNG')

icon_512 = img.resize((512, 512), Image.Resampling.LANCZOS)
icon_512.save('/home/ubuntu/solar-exit-quiz/client/public/icon-512.png', format='PNG')

print("Favicon and icons created successfully!")
