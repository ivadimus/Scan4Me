// Renders a scanned page with a filter + rotation using Skia (GPU-free raster surface).
// The same function drives previews (small, returned as data URI) and export (large, JPEG file),
// so what you see in the editor is exactly what goes into the PDF.
import { ImageFormat, Skia, TileMode, type SkImage } from '@shopify/react-native-skia';
import { File } from 'expo-file-system';

import { getFilter, type FilterId } from './filters';

export type Rotation = 0 | 90 | 180 | 270;

const imageCache = new Map<string, SkImage>();

async function loadImage(uri: string): Promise<SkImage> {
  const cached = imageCache.get(uri);
  if (cached) return cached;
  const data = await Skia.Data.fromURI(uri);
  const img = Skia.Image.MakeImageFromEncoded(data);
  if (!img) throw new Error('Не удалось открыть изображение');
  if (imageCache.size > 12) imageCache.clear();
  imageCache.set(uri, img);
  return img;
}

export function forgetImage(uri: string) {
  imageCache.delete(uri);
}

const SHARPEN = [0, -1, 0, -1, 5, -1, 0, -1, 0];

/** Returns base64 JPEG of the processed page, longest side <= maxSide. */
export async function renderPageBase64(
  uri: string,
  filterId: FilterId,
  rotation: Rotation,
  maxSide: number,
  quality = 85,
): Promise<{ base64: string; width: number; height: number }> {
  const img = await loadImage(uri);
  const sw = img.width();
  const sh = img.height();
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const w = Math.round(sw * scale);
  const h = Math.round(sh * scale);
  const quarter = rotation === 90 || rotation === 270;
  const outW = quarter ? h : w;
  const outH = quarter ? w : h;

  const surface = Skia.Surface.Make(outW, outH);
  if (!surface) throw new Error('Не удалось создать поверхность рендера');
  const canvas = surface.getCanvas();
  canvas.clear(Skia.Color('white'));

  const filter = getFilter(filterId);
  const paint = Skia.Paint();
  paint.setColorFilter(Skia.ColorFilter.MakeMatrix(filter.matrix));
  if (filter.sharpen) {
    paint.setImageFilter(
      Skia.ImageFilter.MakeMatrixConvolution(3, 3, SHARPEN, 1, 0, 1, 1, TileMode.Clamp, false, null, null),
    );
  }

  canvas.save();
  canvas.translate(outW / 2, outH / 2);
  canvas.rotate(rotation, 0, 0);
  canvas.drawImageRect(img, Skia.XYWHRect(0, 0, sw, sh), Skia.XYWHRect(-w / 2, -h / 2, w, h), paint);
  canvas.restore();
  surface.flush();

  const snapshot = surface.makeImageSnapshot();
  const base64 = snapshot.encodeToBase64(ImageFormat.JPEG, quality);
  return { base64, width: outW, height: outH };
}

export async function renderPreview(uri: string, filterId: FilterId, rotation: Rotation, maxSide: number) {
  const { base64 } = await renderPageBase64(uri, filterId, rotation, maxSide, 80);
  return `data:image/jpeg;base64,${base64}`;
}

/** Writes processed page to a JPEG file; returns the file uri. */
export async function renderPageToFile(
  uri: string,
  filterId: FilterId,
  rotation: Rotation,
  dest: File,
  maxSide = 2200,
) {
  const { base64 } = await renderPageBase64(uri, filterId, rotation, maxSide, 85);
  if (dest.exists) dest.delete();
  dest.create();
  dest.write(base64, { encoding: 'base64' });
  return dest.uri;
}
