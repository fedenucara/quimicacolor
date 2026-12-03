// Convierte las páginas de un PDF a PNG para mirarlas: node sistema/pdf-a-png.mjs <archivo.pdf> [paginas]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { createCanvas } = require('@napi-rs/canvas');
const pdfjs = require('pdfjs-dist/legacy/build/pdf.mjs');
const [archivo, cuantas = '2'] = process.argv.slice(2);
const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(archivo)), useSystemFonts: false, standardFontDataUrl: 'C:/Users/feden/quimicacolor/sistema/node_modules/pdfjs-dist/standard_fonts/' }).promise;
for (let i = 1; i <= Math.min(doc.numPages, Number(cuantas)); i++) {
  const page = await doc.getPage(i); const vp = page.getViewport({ scale: 1.6 });
  const canvas = createCanvas(vp.width, vp.height); const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const salida = archivo.replace(/\.pdf$/i, `-p${i}.png`); fs.writeFileSync(salida, canvas.toBuffer('image/png')); console.log(salida);
}
