import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { toPng, toJpeg, toCanvas } from 'html-to-image';

export type ExportFormat = 'png' | 'jpeg' | 'webp';

export async function exportElementAsImage(
  element: HTMLElement,
  filename: string,
  format: ExportFormat = 'png'
): Promise<void> {
  if (format === 'webp') {
    const canvas = await toCanvas(element, { cacheBust: true, pixelRatio: 2 });
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode WebP image'))),
        'image/webp',
        0.92
      );
    });
    saveAs(blob, `${filename}.webp`);
    return;
  }

  const fn = format === 'jpeg' ? toJpeg : toPng;
  const dataUrl = await fn(element, { cacheBust: true, pixelRatio: 2 });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  saveAs(blob, `${filename}.${format}`);
}

export async function exportMultipleAsZip(
  items: { dataUrl: string; name: string }[],
  zipName = 'export.zip'
): Promise<void> {
  const zip = new JSZip();
  for (const item of items) {
    const res = await fetch(item.dataUrl);
    const blob = await res.blob();
    zip.file(item.name, blob);
  }
  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, zipName);
}
