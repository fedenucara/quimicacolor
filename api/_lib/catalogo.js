// El catálogo de la web (productos-data.js) leído desde el servidor, con lo
// que necesitan las listas de precios: orden de familias, precio por kilo
// según la regla de la web y el color aproximado de cada dispersión.

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const CATEGORIAS = { colorantes: "Colorantes", dispersiones: "Dispersiones", pigmentos: "Pigmentos", aditivos: "Aditivos" };

// Mismo orden que en productos.html.
const SUB_ORDER = {
  colorantes: ["Ácidos", "Reactivos", "Básicos", "A la Grasa", "Directos", "Otros"],
  pigmentos: ["Orgánico", "Inorgánico", "Fosforescente", "Perlado", "Fluorescente"],
  dispersiones: ["Dispersión", "Fluorescente"],
  aditivos: ["Aditivo"],
};

// Color aproximado de cada dispersión (por SKU), para la muestra al lado del nombre.
const MUESTRAS = {
  "DA-AMA-01": "#F5E61C", "DA-AMA-02": "#F7CF12", "DA-AMA-03": "#C8912A", "DA-AMA-04": "#F8DA1E",
  "DA-AZU-01": "#1F3F9E", "DA-AZU-02": "#1A6FBF", "DA-BLA-01": "#F6F6F6",
  "DA-NAR-01": "#F0501E", "DA-NAR-02": "#F26A1B", "DA-NEG-01": "#1A1A1A",
  "DA-ROJ-05": "#D1202F", "DA-ROJ-01": "#E1251B", "DA-ROJ-04": "#C4193A", "DA-ROJ-07": "#9B3B25", "DA-ROJ-02": "#E0302A",
  "DA-ROS-01": "#D83A8C", "DA-VER-01": "#0E8A4F", "DA-VIO-01": "#5A2D91",
  "DA-AMA-07": "#EAFF00", "DA-AZU-04": "#2A6CFF", "DA-CEL-01": "#33D6FF", "DA-ROS-03": "#FF2BBF",
  "DA-NAR-03": "#FF6A00", "DA-ROJ-09": "#FF2A3C", "DA-ROS-02": "#FF4DA6", "DA-VER-02": "#4CFF33", "DA-VIO-03": "#8A3DFF",
};

let cache = null;

function cargar() {
  if (cache) return cache;
  const src = fs.readFileSync(path.join(process.cwd(), "productos-data.js"), "utf8");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src.replace("const PRODUCTOS_DATA", "globalThis.P"), ctx);
  cache = ctx.P;
  return cache;
}

// Precio por kilo: el manual de ese tamaño si está; si no, 5 % menos desde 5 kg y 10 % desde 10 kg.
function precioKg(p, kg) {
  const k = kg === 1 ? "precio" : "precio" + kg;
  if (p[k] != null) return p[k];
  if (p.precio == null) return null;
  const desc = kg >= 10 ? 0.1 : kg >= 5 ? 0.05 : 0;
  return Math.round(p.precio * (1 - desc) * 100) / 100;
}

// "Colour Index PY12 (Pigment Yellow 12) al 50%" → { ci: "PY12", conc: "50%" }
function colourIndex(p) {
  const d = p.descripcion || "";
  const ci = (d.match(/Colour Index ([A-Z]{1,2}\d+(?::\d+)?)/) || [])[1] || "";
  const conc = (d.match(/al (\d+)\s?%/) || [])[1];
  return { ci, conc: conc ? conc + "%" : "" };
}

const tienePrecio = (p) => p.precio != null || [4, 5, 10, 20, 25].some((k) => p["precio" + k] != null);

const ordenNatural = (a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });

/** Los productos de un rubro, agrupados por categoría y familia, en el orden de la web. */
function productosDe(rubro) {
  const todos = cargar();
  const grupos = [];
  for (const cat of rubro.categorias) {
    const deCat = todos.filter((p) => p.categoria === cat && (!rubro.subcategorias || rubro.subcategorias.includes(p.subcategoria)) && (!rubro.soloConPrecio || tienePrecio(p)));
    const orden = SUB_ORDER[cat] || [];
    const subs = [...new Set(deCat.map((p) => p.subcategoria))].sort((a, b) => {
      const ia = orden.indexOf(a), ib = orden.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || ordenNatural(a, b);
    });
    for (const sub of subs) {
      const items = deCat.filter((p) => p.subcategoria === sub).sort((a, b) => (a.liquido === true) - (b.liquido === true) || ordenNatural(a.nombre, b.nombre));
      grupos.push({ categoria: cat, titulo: subs.length > 1 ? CATEGORIAS[cat] + " · " + sub : CATEGORIAS[cat], items });
    }
  }
  return grupos;
}

module.exports = { cargar, precioKg, colourIndex, productosDe, MUESTRAS, CATEGORIAS };
