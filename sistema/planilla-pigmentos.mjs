// Planilla para que Fede complete el Colour Index y las aplicaciones de cada
// pigmento (catálogo técnico). node sistema/planilla-pigmentos.mjs <salida.xlsx>
import fs from 'node:fs'; import vm from 'node:vm';
import { escribirXlsx } from './xlsx-minimo.mjs';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('productos-data.js', 'utf8').replace('const PRODUCTOS_DATA', 'globalThis.P'), ctx);
const SUG = { 'PG-BLA-01': 'PW6', 'PG-AMA-07': 'PY42', 'PG-ROJ-07': 'PR101', 'PG-AZU-04': 'PB29' };
const LETRA = { Amarillo: 'PY', Azul: 'PB', Naranja: 'PO', Rojo: 'PR', Verde: 'PG', Violeta: 'PV' };
const ci = (p) => { if (SUG[p.sku]) return SUG[p.sku]; const m = p.nombre.match(/^(Amarillo|Azul|Naranja|Rojo|Verde|Violeta) ([\d:]+)$/); return m ? LETRA[m[1]] + m[2] : '(sin C.I.)'; };
const ORDEN = ['Orgánico', 'Inorgánico', 'Fosforescente', 'Perlado', 'Fluorescente'];
const pigs = ctx.P.filter((p) => p.categoria === 'pigmentos').sort((a, b) => ORDEN.indexOf(a.subcategoria) - ORDEN.indexOf(b.subcategoria) || a.sku.localeCompare(b.sku));
const cab = ['Código', 'Tipo', 'Pigmento', 'C.I. sugerido', 'C.I. corregido (si está mal)', 'Pinturas', 'Tintas', 'Plásticos', 'Caucho', 'Construcción', 'Textil', 'Notas'];
const filas = [cab, ...pigs.map((p) => [p.sku, p.subcategoria, p.nombre, ci(p), '', '', '', '', '', '', '', ''])];
filas.push([], ['Cómo completar', '', 'En cada columna de aplicación poné X si el pigmento sirve para eso, o X? si sirve con reservas (como los círculos vacíos de Lauren). Si el C.I. sugerido está mal, escribí el correcto en la columna de al lado. Notas: lo que quieras que aparezca, por ejemplo "sólo interior".']);
escribirXlsx(process.argv[2], [{ nombre: 'Pigmentos', anchos: [11, 13, 32, 13, 22, 10, 10, 10, 10, 13, 10, 30], filas }]);
console.log(process.argv[2], pigs.length, 'pigmentos');
