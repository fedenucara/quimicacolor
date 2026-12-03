// Placas para Instagram (1080×1350) con la estética de Química Color: fondo claro, foto de producto, titular grande,
// franja del color del producto y pie con la web y el Instagram.  node sistema/placas.mjs <carpeta de salida>
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const sharp = createRequire(import.meta.url)('sharp');
const salida = process.argv[2] || 'placas';
fs.mkdirSync(salida, { recursive: true });
const W = 1080, H = 1350;
const FUENTE = "Bahnschrift, 'Segoe UI', Arial, sans-serif";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const PLACAS = [
  {
    archivo: 'fabricas-de-pintura', foto: 'imgs/disp-rojo-f4r.webp', acento: '#D7261E', oscuro: '#8E1812',
    publico: 'PARA FÁBRICAS DE PINTURA',
    titulo: ['Entoná tu látex', 'con pastas al 50 %'],
    bajada: ['Dispersiones pigmentarias base acuosa, listas para usar.', 'Baldes de 1, 4, 5, 10 y 20 kg. Stock permanente.'],
    cta: 'Pedí la lista de precios por WhatsApp',
  },
  {
    archivo: 'productos-de-limpieza', foto: 'imgs/colorante-azul-vt.webp', acento: '#1E63D6', oscuro: '#123E8A',
    publico: 'PARA PRODUCTOS DE LIMPIEZA',
    titulo: ['El color que identifica', 'a tu detergente'],
    bajada: ['Colorantes solubles en agua, de alta concentración.', 'Bolsas de 1 kg, cajas de 5 kg y bolsas de 25 kg.'],
    cta: 'Te asesoramos en la dosificación',
  },
  {
    archivo: 'revestimientos', foto: 'imgs/pig-rojo-ferrite.webp', acento: '#B8432A', oscuro: '#7A2B1A',
    publico: 'PARA REVESTIMIENTOS Y MORTEROS',
    titulo: ['Óxidos de hierro', 'que no se van con el sol'],
    bajada: ['Pigmentos inorgánicos resistentes a la luz y al álcali.', 'Bolsas de 1, 5 y 25 kg. Envíos a todo el país.'],
    cta: 'Mirá el catálogo en quimicacolor.com.ar',
  },
];

for (const p of PLACAS) {
  const anchoPill = Math.round(p.publico.length * 17.6 + 60);
  const yBanda = 770;
  const fondo = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#ffffff"/>
    <rect x="0" y="${yBanda}" width="${W}" height="${H - yBanda}" fill="${p.acento}"/>
    <rect x="0" y="1215" width="${W}" height="${H - 1215}" fill="${p.oscuro}"/>
    <!-- marca -->
    <text x="150" y="112" font-family="${FUENTE}" font-weight="700" font-size="40" letter-spacing="6" fill="#111">QUÍMICA COLOR</text>
    <text x="150" y="146" font-family="${FUENTE}" font-size="21" letter-spacing="3" fill="#6b7280">DISPERSIONES · PIGMENTOS · COLORANTES · ADITIVOS</text>
    <!-- público -->
    <rect x="72" y="${yBanda + 44}" width="${anchoPill}" height="54" rx="27" fill="#ffffff"/>
    <text x="102" y="${yBanda + 80}" font-family="${FUENTE}" font-weight="700" font-size="24" letter-spacing="2" fill="${p.oscuro}">${esc(p.publico)}</text>
    <!-- titular -->
    ${p.titulo.map((l, i) => `<text x="72" y="${yBanda + 190 + i * 92}" font-family="${FUENTE}" font-weight="700" font-size="82" fill="#ffffff">${esc(l)}</text>`).join('')}
    ${p.bajada.map((l, i) => `<text x="72" y="${yBanda + 190 + (p.titulo.length - 1) * 92 + 56 + i * 40}" font-family="${FUENTE}" font-size="30" fill="#ffffffdd">${esc(l)}</text>`).join('')}
    <!-- pie -->
    <text x="72" y="1268" font-family="${FUENTE}" font-weight="700" font-size="29" fill="#fff">${esc(p.cta)}</text>
    <text x="72" y="1312" font-family="${FUENTE}" font-size="24" fill="#ffffffcc">quimicacolor.com.ar  ·  @quimicacolor  ·  WhatsApp 11 3760-8638  ·  Villa Martelli</text>
  </svg>`;
  const marca = await sharp('favicon.svg').resize(66, 66).png().toBuffer();
  const foto = await sharp(p.foto).trim({ threshold: 12 }).resize({ width: 880, height: 560, fit: 'inside' }).png().toBuffer();
  const { width: fw, height: fh } = await sharp(foto).metadata();
  const xFoto = Math.round((W - fw) / 2), yFoto = 185 + Math.round((560 - fh) / 2);
  await sharp(Buffer.from(fondo))
    .composite([{ input: marca, left: 72, top: 78 }, { input: foto, left: xFoto, top: yFoto }])
    .jpeg({ quality: 92 }).toFile(path.join(salida, `qc-${p.archivo}.jpg`));
  console.log('ok', p.archivo);
}
