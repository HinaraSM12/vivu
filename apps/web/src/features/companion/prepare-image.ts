const MAX_SIDE = 1024;
const MAX_BYTES = 500_000;

/**
 * Reduce la foto antes de guardarla. Al volver a dibujarla en un lienzo se
 * descartan los metadatos del archivo original, incluida la ubicación.
 */
export async function prepareImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error('Adjunta una foto JPG, PNG o WebP.');
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No pudimos procesar la foto.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    // Cada 4 caracteres en base64 representan 3 bytes.
    const bytes = ((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4;
    if (bytes <= MAX_BYTES) return dataUrl;
  }
  throw new Error('La foto es demasiado grande. Prueba con otra.');
}
