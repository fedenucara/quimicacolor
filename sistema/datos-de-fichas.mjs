// Lee las fichas técnicas (fichas/*.pdf de pigmentos, dispersiones y colorantes)
// y saca por SKU lo que usa el catálogo técnico: solidez a la luz (1–8),
// estabilidad al calor (°C), aplicaciones y, en los colorantes, el Colour Index
// (nombre y número), la clase química y la solubilidad. Escribe api/_lib/datos-fichas.json.
//   node sistema/datos-de-fichas.mjs
// Correrlo de nuevo cuando cambie una ficha.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const pdfjs = require('pdfjs-dist/legacy/build/pdf.mjs');
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(raiz, 'fichas');
const salida = {};
const rango = (m) => (m ? (m[2] ? `${m[1]}-${m[2]}` : Number(m[1])) : null);
for (const f of fs.readdirSync(dir).filter((f) => /^(disp|pig|colorante)/.test(f) && f.endsWith('.pdf')).sort()) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(path.join(dir, f))), useSystemFonts: false, standardFontDataUrl: path.join(raiz, 'sistema/node_modules/pdfjs-dist/standard_fonts/') }).promise;
  let texto = '';
  for (let i = 1; i <= doc.numPages; i++) { const pg = await doc.getPage(i); const tc = await pg.getTextContent(); texto += tc.items.map((it) => it.str + (it.hasEOL ? '\n' : ' ')).join(''); }
  // El PDF separa las letras con un espacio y las palabras con dos o más:
  // "plano" va sin ningún espacio (para buscar rótulos) y "conEspacios" recupera las palabras.
  const plano = texto.replace(/[^\p{L}\p{N}\n()%°:,.\-–\/]/gu, '').replace(/\n+/g, '\n');
  const conEspacios = texto.replace(/ {2,}/g, '\u0001').replace(/ /g, '').replace(/\u0001/g, ' ').replace(/[^\p{L}\p{N}\n ()%°:,.\-–\/]/gu, '').replace(/ *\n */g, '\n').replace(/\n+/g, '\n');
  const sku = (plano.match(/SKU([A-Z]{2}-[A-Z]{3}-\d{2}(?:-(?:40L|LIQ|100L))?|PP-\d{3})/) || [])[1];
  if (!sku) continue; // las fichas de vaselina y la de fluorescentes no tienen SKU propio
  const colorante = f.startsWith('colorante');
  // Pigmentos y dispersiones: "Solidez a la luz (1–8) 7". Colorantes: "Solidez a la luz 3–4" o sólo "Solidez 2".
  const luz = rango(plano.match(/Solidezalaluz\(?1[–-]?8\)?(\d)()/) || plano.match(/Solidezalaluz(\d)[–-]?(\d)?/) || (colorante && plano.match(/\nSolidez(\d)[–-]?(\d)?/)));
  const calor = (plano.match(/Estabilidad(?:alcalor|térmica)(\d{3})/) || [])[1];
  // Los títulos vienen con letras sueltas ("APLICAC IONES"): se buscan admitiendo espacios.
  const aplicaciones = (conEspacios.split(/\nA ?P ?L ?I ?C ?A ?C ?I ?O ?N ?E ?S *\n/)[1] || '').split(/\nM ?A ?N ?I ?P ?U ?L ?E ?O/)[0].split('\n').filter(Boolean);
  salida[sku] = { ficha: 'fichas/' + f, luz, calor: calor ? Number(calor) : null, aplicaciones };
  if (colorante) {
    // "Color Index Acid Blue 1 C.I. N° 42045" / "Color Index C.I. 15985 (Sunset Yellow)"
    const m = plano.match(/ColorIndex((?:Acid|Basic|Reactive|Direct|Solvent|Disperse|Vat|Food|Mordant)(?:Yellow|Orange|Red|Violet|Blue|Green|Brown|Black))(\d+)/);
    const esp = plano.match(/ColorIndexC\.I\.\d+\(?([A-Za-z]+)\)?/);
    const separar = (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2');
    const ciNombre = m ? `${separar(m[1])} ${m[2]}` : esp ? separar(esp[1]) : null;
    const ciNum = (plano.match(/C\.I\.N°(\d{5})/) || [])[1];
    const clase = (conEspacios.match(/Clase química ([^\n]+?)(?= Origen|\n)/) || [])[1] || null;
    const solubilidad = (conEspacios.match(/\nSolubilidad ([^\n]*)/) || [])[1] || null;
    Object.assign(salida[sku], { ciNombre, ciNum: ciNum ? Number(ciNum) : null, clase, solubilidad });
  }
  console.log(sku.padEnd(14), 'luz', String(luz ?? '-').padEnd(3), 'calor', String(calor || '-').padEnd(3), colorante ? `${salida[sku].ciNombre} ${salida[sku].ciNum || ''} | ${salida[sku].clase} | ${salida[sku].solubilidad} | ${aplicaciones.join(' / ')}` : f);
}
fs.writeFileSync(path.join(raiz, 'api/_lib/datos-fichas.json'), JSON.stringify(salida, null, 1) + '\n');
console.log(Object.keys(salida).length, 'fichas → api/_lib/datos-fichas.json');
