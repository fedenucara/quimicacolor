// Placas para Instagram (1080×1350) de Química Color: todo dibujado (SVG), sin fotos. Tres estilos con los seis
// colores del logo: "gotas" (chorreadas desde arriba), "hexagonos" (los del logo, en grande) y "mancha" (salpicadura).
//   node sistema/placas.mjs <carpeta de salida>
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const sharp = createRequire(import.meta.url)('sharp');
const salida = process.argv[2] || 'placas';
fs.mkdirSync(salida, { recursive: true });
const W = 1080, H = 1350;
const FUENTE = "Bahnschrift, 'Segoe UI', Arial, sans-serif";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TINTA = '#1b1b2f', GRIS = '#5c5f6e';
const LOGO = ['#E8312A', '#2F4DA8', '#2C8C6E', '#4FAE3C', '#F2C21F', '#F08A24'];

const PLACAS = [
  {
    archivo: 'fabricas-de-pintura', estilo: 'gotas', acento: '#E8312A',
    publico: 'FÁBRICAS DE PINTURA',
    titulo: ['Vos hacés', 'la pintura.', 'Nosotros, el color.'],
    bajada: 'Dispersiones al 50 % listas para entonar látex y acrílicos.',
  },
  {
    archivo: 'productos-de-limpieza', estilo: 'hexagonos', acento: '#2F4DA8',
    publico: 'PRODUCTOS DE LIMPIEZA',
    titulo: ['Que tu detergente', 'se vea de lejos.'],
    bajada: 'Colorantes al agua: con unos gramos por tonelada ya tenés el color.',
  },
  {
    archivo: 'revestimientos', estilo: 'mancha', acento: '#F08A24',
    publico: 'REVESTIMIENTOS Y MORTEROS',
    titulo: ['Color que el sol', 'no apaga.'],
    bajada: 'Óxidos de hierro y pigmentos inorgánicos, firmes a la luz y al álcali.',
  },
];

// Semilla fija para que cada placa salga siempre igual.
function azar(semilla) { let s = semilla; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }

const hexagono = (cx, cy, r, color, extra = '') => {
  const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`); }
  return `<polygon points="${pts.join(' ')}" fill="${color}" ${extra}/>`;
};

// Gotas que chorrean desde el borde de arriba.
function gotas(p) {
  const r = azar(7);
  const anchos = [150, 120, 170, 110, 160, 130, 140];
  let x = -20, s = '';
  anchos.forEach((w, i) => {
    const largo = 280 + r() * 380;
    const color = LOGO[i % LOGO.length];
    s += `<path d="M${x} 0 H${x + w} V${largo} A${w / 2} ${w / 2} 0 0 1 ${x} ${largo} Z" fill="${color}"/>`;
    // una gotita suelta debajo
    if (r() > 0.4) { const gy = largo + 60 + r() * 90, gr = 14 + r() * 16; s += `<path d="M${x + w / 2} ${gy - gr * 1.6} C${x + w / 2 + gr} ${gy - gr * 0.3} ${x + w / 2 + gr} ${gy + gr} ${x + w / 2} ${gy + gr} C${x + w / 2 - gr} ${gy + gr} ${x + w / 2 - gr} ${gy - gr * 0.3} ${x + w / 2} ${gy - gr * 1.6} Z" fill="${color}"/>`; }
    x += w + 12;
  });
  return s;
}

// Los hexágonos del logo, grandes y superpuestos, en la parte de arriba.
function hexagonos() {
  const r = azar(3);
  let s = '';
  const puestos = [[180, 170, 210], [520, 120, 160], [860, 200, 240], [330, 460, 180], [700, 430, 200], [1000, 560, 150], [120, 620, 130], [540, 680, 110]];
  puestos.forEach(([cx, cy, rad], i) => { s += hexagono(cx, cy, rad, LOGO[i % LOGO.length], `opacity="0.92" transform="rotate(${Math.round(r() * 30 - 15)} ${cx} ${cy})"`); });
  return s;
}

// Una mancha grande del color de acento con salpicaduras de los otros colores.
function mancha(p) {
  const r = azar(11);
  const cx = 560, cy = 420, R = 300;
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${p.acento}"/>`;
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + r() * 0.3, d = R * (0.78 + r() * 0.3), rr = 40 + r() * 70; s += `<circle cx="${(cx + d * Math.cos(a)).toFixed(1)}" cy="${(cy + d * Math.sin(a)).toFixed(1)}" r="${rr.toFixed(1)}" fill="${p.acento}"/>`; }
  // gotas chicas de otros colores alrededor
  for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = R * (1.25 + r() * 0.55), rr = 8 + r() * 26; const color = LOGO[(i + 1) % LOGO.length]; if (color === p.acento) continue; s += `<circle cx="${(cx + d * Math.cos(a)).toFixed(1)}" cy="${(cy + d * 0.8 * Math.sin(a)).toFixed(1)}" r="${rr.toFixed(1)}" fill="${color}"/>`; }
  return s;
}

for (const p of PLACAS) {
  const anchoPill = Math.round(p.publico.length * 15.2 + 56);
  const nT = p.titulo.length, cuerpo = nT >= 3 ? 88 : 96, paso = cuerpo * 1.06;
  const yFin = 1130; // base de la bajada
  const yBajada = yFin, yTit0 = yBajada - 70 - (nT - 1) * paso, yPill = yTit0 - cuerpo - 30;
  const dibujo = p.estilo === 'gotas' ? gotas(p) : p.estilo === 'hexagonos' ? hexagonos() : mancha(p);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#ffffff"/>
    ${dibujo}
    <rect x="72" y="${yPill}" width="${anchoPill}" height="50" rx="25" fill="${TINTA}"/>
    <text x="100" y="${yPill + 34}" font-family="${FUENTE}" font-weight="700" font-size="22" letter-spacing="2" fill="#fff">${esc(p.publico)}</text>
    ${p.titulo.map((l, i) => `<text x="72" y="${yTit0 + i * paso}" font-family="${FUENTE}" font-weight="700" font-size="${cuerpo}" fill="${TINTA}">${esc(l)}</text>`).join('')}
    <text x="72" y="${yBajada}" font-family="${FUENTE}" font-size="30" fill="${GRIS}">${esc(p.bajada)}</text>
    <rect x="0" y="1218" width="${W}" height="${H - 1218}" fill="${TINTA}"/>
    <text x="150" y="1266" font-family="${FUENTE}" font-weight="700" font-size="28" letter-spacing="4" fill="#fff">QUÍMICA COLOR</text>
    <text x="150" y="1300" font-family="${FUENTE}" font-size="21" fill="#ffffffbb">quimicacolor.com.ar  ·  WhatsApp 11 3760-8638  ·  Villa Martelli</text>
    <text x="${W - 72}" y="1284" text-anchor="end" font-family="${FUENTE}" font-weight="700" font-size="24" fill="${p.acento}">@quimicacolor</text>
  </svg>`;
  const marca = await sharp('favicon.svg').resize(64, 64).png().toBuffer();
  await sharp(Buffer.from(svg)).composite([{ input: marca, left: 72, top: 1252 }]).jpeg({ quality: 92 }).toFile(path.join(salida, `qc-${p.archivo}.jpg`));
  console.log('ok', p.archivo);
}
