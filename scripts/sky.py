"""Draws src/tax/sky.webp: dawn over cloud, from layered noise. Needs numpy, pillow."""
import sys
import numpy as np
from PIL import Image

W, H = 2000, 1250
rng = np.random.default_rng(3)


def smooth(rows, cols):
    grid = Image.fromarray(rng.random((rows, cols)).astype(np.float32))
    return np.asarray(grid.resize((W, H), Image.Resampling.BICUBIC))


noise = sum(smooth(2 + 3 * 2**i, 2 + 2 * 2**i) * 0.52**i for i in range(8))
noise = (noise - noise.min()) / (noise.max() - noise.min())
y = np.linspace(0, 1, H)[:, None]

stops = [0, 0.42, 0.74, 0.9, 1]
colours = np.array([[31, 78, 196], [66, 122, 232], [147, 184, 250], [247, 208, 196], [255, 226, 205]], float)
sky = np.stack([np.interp(y[:, 0], stops, colours[:, c]) for c in range(3)], 1)[:, None, :].repeat(W, 1)

# Thin at the top, where the headline sits, and heavy towards the horizon.
amount = np.interp(y, [0, 0.3, 0.62, 1], [0.12, 0.2, 0.62, 1.0])
cloud = np.clip((noise - 0.5 + amount * 0.16) * 3.2, 0, 1) ** 1.3 * amount
light = np.interp(y, [0, 0.6, 1], [0, 0.35, 1])[..., None]
tint = np.array([236, 243, 255]) * (1 - light) + np.array([255, 238, 226]) * light
image = sky * (1 - cloud[..., None]) + tint * cloud[..., None]
image += rng.normal(0, 2.2, (H, W, 1))
Image.fromarray(np.clip(image, 0, 255).astype(np.uint8)).save(sys.argv[1], quality=72, method=6)
