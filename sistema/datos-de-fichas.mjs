// Lee las fichas técnicas (fichas/*.pdf de pigmentos y dispersiones) y saca
// por SKU la solidez a la luz (1–8), la estabilidad al calor (°C) y las
// aplicaciones, para el catálogo técnico. Escribe api/_lib/datos-fichas.json.
//   node sistema/datos-de-fichas.mjs
// Correrlo de nuevo cuando cambie una ficha.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const pdfjs = require('pdfjs-dist/legacy/build/pdf.mjs');
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(raiz, 'fichas');
const salida = {};
for (const f of fs.readdirSync(dir).filter((f) => /^(disp|pig)/.test(f) && f.endsWith('.pdf')).sort()) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(path.join(dir, f))), useSystemFonts: false, standardFontDataUrl: path.join(raiz, 'sistema/node_modules/pdfjs-dist/standard_fonts/') }).promise;
  let texto = '';
  for (let i = 1; i <= doc.numPages; i++) { const pg = await doc.getPage(i); const tc = await pg.getTextContent(); texto += tc.items.map((it) => it.str + (it.hasEOL ? '\n' : ' ')).join(''); }
  // El PDF separa las letras con espacios: se trabaja sin espacios.
  const plano = texto.replace(/[^\p{L}\p{N}\n()%°:,.\-–]/gu, '').replace(/\n+/g, '\n');
  const sku = (plano.match(/SKU([A-Z]{2}-[A-Z]{3}-\d{2}|PP-\d{3})/) || [])[1];
  if (!sku) continue; // las fichas de vaselina y la de fluorescentes no tienen SKU propio
  const luz = (plano.match(/Solidezalaluz\(?1[–-]?8\)?(\d)/) || [])[1];
  const calor = (plano.match(/Estabilidadalcalor(\d{3})/) || [])[1];
  const aplicaciones = (plano.split(/APLICACIONES\n/)[1] || '').split(/\nMANIPULEO/)[0].split('\n').filter(Boolean);
  salida[sku] = { ficha: 'fichas/' + f, luz: luz ? Number(luz) : null, calor: calor ? Number(calor) : null, aplicaciones };
  console.log(sku.padEnd(10), 'luz', luz || '-', 'calor', calor || '-', f);
}
fs.writeFileSync(path.join(raiz, 'api/_lib/datos-fichas.json'), JSON.stringify(salida, null, 1) + '\n');
console.log(Object.keys(salida).length, 'fichas → api/_lib/datos-fichas.json');
