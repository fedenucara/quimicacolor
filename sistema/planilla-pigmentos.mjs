// Planilla para que Fede complete el Colour Index y las aplicaciones de cada
// pigmento (catálogo técnico). node sistema/planilla-pigmentos.mjs <salida.xlsx>
import fs from 'node:fs'; import vm from 'node:vm';
import { escribirXlsx } from './xlsx-minimo.mjs';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('productos-data.js', 'utf8').replace('const PRODUCTOS_DATA', 'globalThis.P'), ctx);
const FICHAS = JSON.parse(fs.readFileSync('api/_lib/datos-fichas.json', 'utf8'));
// Solidez a la luz típica del C.I. para los que no tienen ficha (a confirmar por Fede).
const LUZ_TIPICA = { 'PG-AMA-01': 6, 'PG-AMA-03': 5, 'PG-NAR-01': 6, 'PG-NAR-02': 5, 'PG-ROJ-03': 5, 'PG-BLA-01': 8, 'PG-AMA-07': 8, 'PG-ROJ-07': 8, 'PG-AZU-04': 7, 'PG-VER-02': 7 };
const SUG = { 'PG-BLA-01': 'PW6', 'PG-AMA-07': 'PY42', 'PG-ROJ-07': 'PR101', 'PG-AZU-04': 'PB29' };
const LETRA = { Amarillo: 'PY', Azul: 'PB', Naranja: 'PO', Rojo: 'PR', Verde: 'PG', Violeta: 'PV' };
const ci = (p) => { if (SUG[p.sku]) return SUG[p.sku]; const m = p.nombre.match(/^(Amarillo|Azul|Naranja|Rojo|Verde|Violeta) ([\d:]+)$/); return m ? LETRA[m[1]] + m[2] : '(sin C.I.)'; };
const ORDEN = ['Orgánico', 'Inorgánico', 'Fosforescente', 'Perlado', 'Fluorescente'];
const pigs = ctx.P.filter((p) => p.categoria === 'pigmentos').sort((a, b) => ORDEN.indexOf(a.subcategoria) - ORDEN.indexOf(b.subcategoria) || a.sku.localeCompare(b.sku));
const cab = ['Código', 'Tipo', 'Pigmento', 'C.I. sugerido', 'C.I. corregido (si está mal)', 'Solidez a la luz (1-8)', 'Estabilidad al calor (°C)', 'Pinturas', 'Tintas', 'Plásticos', 'Caucho', 'Construcción', 'Textil', 'Notas'];
const luzDe = (p) => { const f = FICHAS[p.sku]; if (f && f.luz) return f.luz; const t = LUZ_TIPICA[p.sku]; return t ? t + ' ?' : p.subcategoria === 'Perlado' ? '8 ?' : p.subcategoria === 'Fluorescente' ? '3 ?' : ''; };
const calorDe = (p) => { const f = FICHAS[p.sku]; return f && f.calor ? f.calor : ''; };
// Aplicaciones sugeridas desde la ficha técnica (X), para que Fede las revise.
const apDe = (p) => { const f = FICHAS[p.sku]; const t = (f ? f.aplicaciones.join(' ') : '').toLowerCase(); const x = (re) => (re.test(t) ? 'X' : ''); return [x(/pintura/), x(/tinta/), x(/pl[aá]stico/), x(/caucho/), x(/construcci|revestim|cemento/), x(/textil/)]; };
const filas = [cab, ...pigs.map((p) => [p.sku, p.subcategoria, p.nombre, ci(p), '', luzDe(p), calorDe(p), ...apDe(p), ''])];
filas.push([], ['Cómo completar', '', 'Aplicaciones: X si el pigmento sirve para eso, X? si sirve con reservas (círculo vacío). Las X ya puestas salen de la ficha técnica de la web: revisalas. Solidez a la luz: los números sin signo salen de la ficha; los que tienen ? son el valor típico de ese C.I., confirmalos o cambialos. Si el C.I. sugerido está mal, escribí el correcto al lado. Notas: lo que quieras que aparezca, por ejemplo "sólo interior".']);
escribirXlsx(process.argv[2], [{ nombre: 'Pigmentos', anchos: [11, 13, 32, 13, 22, 20, 22, 10, 10, 10, 10, 13, 10, 30], filas }]);
console.log(process.argv[2], pigs.length, 'pigmentos');
