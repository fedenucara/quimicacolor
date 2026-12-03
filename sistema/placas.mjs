// Placas para Instagram (1080×1350) de Química Color: fondo colorido a pantalla completa (un mosaico con los colores
// de las dispersiones, o una imagen de la solución), degradado oscuro abajo y el texto encima.
//   node sistema/placas.mjs <carpeta de salida> [carpeta con las imágenes de fondo]
// Sin fotos del envase: la idea es que se vea color y el resultado, no el balde.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const sharp = createRequire(import.meta.url)('sharp');
const salida = process.argv[2] || 'placas';
const fondos = process.argv[3] || salida;
fs.mkdirSync(salida, { recursive: true });
const W = 1080, H = 1350;
const FUENTE = "Bahnschrift, 'Segoe UI', Arial, sans-serif";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Colores reales de las dispersiones (los mismos de api/_lib/catalogo.js).
const COLORES = ['#E1251B', '#F0501E', '#F26A1B', '#F7CF12', '#F5E61C', '#4CFF33', '#0E8A4F', '#33D6FF', '#1A6FBF', '#1F3F9E', '#5A2D91', '#D83A8C', '#FF2BBF', '#C4193A', '#9B3B25', '#C8912A', '#F8DA1E', '#2A6CFF', '#8A3DFF', '#FF6A00'];

const PLACAS = [
  {
    archivo: 'fabricas-de-pintura', fondo: 'mosaico', acento: '#F7CF12',
    publico: 'FÁBRICAS DE PINTURA',
    titulo: ['Toda la carta', 'con 8 colores'],
    bajada: ['Dispersiones al 50 % para entonar látex y acrílicos.', 'Tres primarios, tres secundarios, blanco y negro.'],
    cta: 'Pedí la lista para pintura acrílica por WhatsApp',
  },
  {
    archivo: 'productos-de-limpieza', fondo: 'productos-de-limpieza.png', acento: '#33D6FF',
    publico: 'PRODUCTOS DE LIMPIEZA',
    titulo: ['Que tu detergente', 'se reconozca de lejos'],
    bajada: ['Colorantes solubles en agua, de alta concentración.', 'Con unos gramos por tonelada ya tenés el color.'],
    cta: 'Te asesoramos en la dosificación',
  },
  {
    archivo: 'revestimientos', fondo: 'revestimientos.png', acento: '#F08A24',
    publico: 'REVESTIMIENTOS Y MORTEROS',
    titulo: ['Color que aguanta', 'sol, lluvia y cal'],
    bajada: ['Óxidos de hierro y pigmentos inorgánicos', 'resistentes a la luz y al álcali.'],
    cta: 'Mirá el catálogo en quimicacolor.com.ar',
  },
  {
    archivo: 'pintura-pour', fondo: 'fabricas-de-pintura.png', acento: '#E1251B',
    publico: 'FÁBRICAS DE PINTURA',
    titulo: ['Entoná tu látex', 'con pastas al 50 %'],
    bajada: ['Dispersiones pigmentarias base acuosa, listas para usar.', 'Stock permanente en Villa Martelli.'],
    cta: 'Pedí la lista de precios por WhatsApp',
  },
];

// Mosaico: columnas de color de distinto alto, como una carta de colores desordenada.
function mosaico() {
  const cols = 5, filas = 7, cw = W / cols, ch = H / filas;
  let r = '';
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
    const color = COLORES[(f * 3 + c * 7) % COLORES.length];
    r += `<rect x="${c * cw}" y="${f * ch}" width="${cw + 1}" height="${ch + 1}" fill="${color}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${r}</svg>`;
}

for (const p of PLACAS) {
  const anchoPill = Math.round(p.publico.length * 15.2 + 56);
  const yT = 905; // base del titular
  const capa = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.38" stop-color="#000" stop-opacity="0"/>
        <stop offset="0.62" stop-color="#000" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.88"/>
      </linearGradient>
      <linearGradient id="t" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect width="${W}" height="220" fill="url(#t)"/>
    <!-- marca -->
    <text x="150" y="112" font-family="${FUENTE}" font-weight="700" font-size="38" letter-spacing="6" fill="#fff">QUÍMICA COLOR</text>
    <text x="150" y="144" font-family="${FUENTE}" font-size="19" letter-spacing="3" fill="#ffffffcc">DISPERSIONES · PIGMENTOS · COLORANTES · ADITIVOS</text>
    <!-- público -->
    <rect x="72" y="${yT - 230}" width="${anchoPill}" height="50" rx="25" fill="${p.acento}"/>
    <text x="100" y="${yT - 196}" font-family="${FUENTE}" font-weight="700" font-size="22" letter-spacing="2" fill="#111">${esc(p.publico)}</text>
    <!-- titular -->
    ${p.titulo.map((l, i) => `<text x="72" y="${yT + i * 94}" font-family="${FUENTE}" font-weight="700" font-size="86" fill="#ffffff">${esc(l)}</text>`).join('')}
    ${p.bajada.map((l, i) => `<text x="72" y="${yT + (p.titulo.length - 1) * 94 + 62 + i * 40}" font-family="${FUENTE}" font-size="30" fill="#ffffffe6">${esc(l)}</text>`).join('')}
    <!-- pie -->
    <rect x="72" y="1218" width="60" height="5" fill="${p.acento}"/>
    <text x="72" y="1262" font-family="${FUENTE}" font-weight="700" font-size="28" fill="#fff">${esc(p.cta)}</text>
    <text x="72" y="1304" font-family="${FUENTE}" font-size="23" fill="#ffffffcc">quimicacolor.com.ar  ·  @quimicacolor  ·  WhatsApp 11 3760-8638  ·  Villa Martelli</text>
  </svg>`;
  const marca = await sharp('favicon.svg').resize(64, 64).png().toBuffer();
  let base;
  if (p.fondo === 'mosaico') base = sharp(Buffer.from(mosaico())).png();
  else {
    const f = path.join(fondos, p.fondo);
    if (!fs.existsSync(f)) { console.log('falta el fondo', f, '→ salto', p.archivo); continue; }
    base = sharp(f).resize(W, H, { fit: 'cover' });
  }
  await base.composite([{ input: Buffer.from(capa) }, { input: marca, left: 72, top: 80 }])
    .jpeg({ quality: 92 }).toFile(path.join(salida, `qc-${p.archivo}.jpg`));
  console.log('ok', p.archivo);
}
