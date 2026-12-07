from PIL import Image, ImageEnhance
import numpy as np
def tono(im):
    im = im.convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255
    # desaturar ligeramente
    g = a.mean(axis=2, keepdims=True); a = g + (a - g) * 0.78
    # agua (azul dominante): llevar a un azul petróleo sobrio
    water = np.clip((a[..., 2] - np.maximum(a[..., 0], a[..., 1]) - 0.04) * 6, 0, 1)[..., None]
    sea = np.array([0.20, 0.33, 0.40]) * (0.75 + 0.5 * a.mean(axis=2, keepdims=True))
    a = a * (1 - water) + sea * water
    # tierra: tono cálido (arena/pergamino) y contraste suave
    warm = np.array([1.04, 1.0, 0.90]); a = a * (1 - (1 - water) * 0.0) * ((1 - water) * warm + water)
    a = np.clip((a - 0.5) * 1.06 + 0.52, 0, 1)
    return Image.fromarray((a * 255).astype(np.uint8))
if __name__ == '__main__':
    for f in ['m8.jpg', 'm7.jpg']: tono(Image.open(f)).save('t_' + f, quality=85)
