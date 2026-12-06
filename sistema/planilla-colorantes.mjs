// Planilla para que Fede complete el Colour Index, la solidez a la luz y los
// usos de los colorantes que no tienen ficha técnica (catálogo técnico).
//   node sistema/planilla-colorantes.mjs <salida.xlsx>
// Correr antes sistema/datos-de-fichas.mjs si cambió alguna ficha.
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module';
import { escribirXlsx } from './xlsx-minimo.mjs';
const require = createRequire(import.meta.url);
const { datosDe, usosDe } = require('../api/_lib/datos-tecnicos.js');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('productos-data.js', 'utf8').replace('const PRODUCTOS_DATA', 'globalThis.P'), ctx);

// Colour Index sugerido por el nombre comercial, para los que no tienen ficha (a confirmar por Fede).
const SUG = {
  'CB-AZU-02': ['Basic Blue 9', 52015, 'azul de metileno'],
  'CB-VER-01': ['Basic Green 4', 42000, 'verde malaquita (oxalato)'],
  'CB-VIO-01': ['Basic Violet 1', 42535, 'violeta de metilo 2B'],
  'CB-NAR-01': ['Basic Orange 2', 11270, 'crisoidina'],
  'CB-NEG-01': ['Solvent Black 5', 50415, 'nigrosina soluble en alcohol'],
  'CA-NEG-01': ['Acid Black 2', 50420, 'nigrosina soluble en agua'],
  'CR-ROJ-01': ['Reactive Red 195', null, ''],
  'CB-AZU-01': ['Basic Blue 26', 44045, 'si es Victoria Pure Blue BO, es Basic Blue 7 (42595)'],
  'CA-VIO-01': ['Acid Violet 17', 42650, 'violeta ácido 4BNS'],
  'CA-NEG-02': ['Acid Black 1', 20470, 'poco seguro: confirmar con el proveedor'],
  'CA-AZU-04': ['Acid Blue 9', 42090, 'poco seguro: confirmar con el proveedor'],
  'CG-VER-01': ['Solvent Green 3', 61565, 'poco seguro: confirmar con el proveedor'],
};
const ORDEN = ['Ácidos', 'Reactivos', 'Básicos', 'A la Grasa', 'Directos', 'Otros'];
const cols = ctx.P.filter((p) => p.categoria === 'colorantes').sort((a, b) => ORDEN.indexOf(a.subcategoria) - ORDEN.indexOf(b.subcategoria) || a.sku.localeCompare(b.sku));
const cab = ['Código', 'Tipo', 'Colorante', 'Colour Index (nombre)', 'C.I. N°', 'Colour Index corregido (si está mal)', 'Solidez a la luz (1-8)', 'Usos principales', 'Notas'];
const filas = [cab];
let conFicha = 0, heredados = 0, sugeridos = 0, vacios = 0;
for (const p of cols) {
  const d = datosDe(p.sku);
  const tipo = p.subcategoria === 'Otros' ? 'Líquido' : p.subcategoria;
  let nombre = d.ciNombre || '', num = d.ciNum || '', luz = d.luz ?? '', usos = d.usos || '', nota = '';
  if ((d.ciNombre || d.clase) && !d.heredado) { conFicha++; nota = 'de la ficha técnica'; if (!nombre && d.clase) nombre = '(' + d.clase.toLowerCase() + ')'; }
  else if (d.heredado) { heredados++; nota = 'igual que el polvo (no tiene ficha propia)'; }
  else if (SUG[p.sku]) { sugeridos++; const [n, c, obs] = SUG[p.sku]; nombre = n + ' ?'; num = c ? c + ' ?' : ''; nota = 'sugerido por el nombre' + (obs ? ': ' + obs : ''); }
  else { vacios++; nota = 'sin ficha: completar'; }
  if (!usos) {
    if (p.subcategoria === 'Ácidos' || p.subcategoria === 'Otros') usos = 'Limpieza ?';
    if (p.subcategoria === 'A la Grasa') usos = usosDe(['hidrocarburos', 'ceras', 'barnices']) + ' ?';
  }
  filas.push([p.sku, tipo, p.nombre, nombre, num, '', luz, usos, nota]);
}
filas.push([], ['Cómo completar', '', 'Las filas "de la ficha técnica" ya están completas: revisalas nomás. Las "sugerido por el nombre" llevan un ? en el Colour Index: confirmá o escribí el correcto en la columna de al lado. Las "sin ficha" están vacías: con el nombre del Colour Index (ej. Acid Red 18) o el número (ej. 16255) alcanza. Solidez a la luz: 1 a 8 (8 es la máxima), como en las fichas. Usos: palabras separadas por " · " (Limpieza · Tintas · Capilar); los que tienen ? son una suposición.']);
escribirXlsx(process.argv[2], [{ nombre: 'Colorantes', anchos: [16, 12, 26, 22, 10, 30, 20, 44, 44], filas }]);
console.log(process.argv[2], cols.length, 'colorantes:', conFicha, 'con ficha,', heredados, 'heredan del polvo,', sugeridos, 'sugeridos,', vacios, 'vacíos');
