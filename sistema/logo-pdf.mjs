// Convierte logo.webp a JPEG sobre blanco (480 px) y lo deja en api/_lib/logo-pdf.js para el membrete de los PDF.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const sharp = createRequire(import.meta.url)('sharp');
const img = sharp('logo.webp').flatten({ background: '#ffffff' }).resize({ width: 480 }).jpeg({ quality: 88 });
const { width, height } = await sharp(await img.toBuffer()).metadata();
const b64 = (await img.toBuffer()).toString('base64');
fs.writeFileSync('api/_lib/logo-pdf.js', `// El logo de Química Color para los PDF, como JPEG sobre blanco (DCTDecode). Generado con sistema/logo-pdf.mjs.\nmodule.exports = { ancho: ${width}, alto: ${height}, jpegBase64: "${b64}" };\n`);
console.log('ok', width, height, b64.length);
