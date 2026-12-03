// Lista de precios en PDF por rubro, con membrete de Química Color.
//   GET /lista-precios/<rubro>.pdf          (rewrite en vercel.json → /api/lista-precios?rubro=<rubro>)
//   GET /api/lista-precios?que=rubros       → JSON con los rubros, para la página /listas
// Los rubros están en api/_lib/rubros.js; el catálogo sale de productos-data.js.

const { RUBROS, rubroPorId } = require("./_lib/rubros");
const { productosDe } = require("./_lib/catalogo");
const { armarPdf } = require("./_lib/pdf-lista");

const sinAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

function fechaHoy() {
  const d = new Date(Date.now() - 3 * 3600 * 1000); // Argentina
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const q = req.query || {};
  if (q.que === "rubros") {
    return res.status(200).json({ rubros: RUBROS.map((r) => ({ id: r.id, nombre: r.nombre, descripcion: r.descripcion, categorias: r.categorias, destacados: Object.keys(r.destacados || {}).length })) });
  }
  const rubro = rubroPorId(String(q.rubro || "general"));
  if (!rubro) return res.status(404).send("No hay una lista con ese nombre.");
  try {
    const fecha = fechaHoy();
    const pdf = armarPdf({ rubro, grupos: productosDe(rubro), fecha });
    const nombre = `Quimica Color - Lista de precios - ${sinAcentos(rubro.nombre)} - ${fecha.replace(/\//g, "-")}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${q.bajar ? "attachment" : "inline"}; filename="${nombre}"`);
    res.status(200).send(pdf);
  } catch (e) {
    res.status(500).send("No se pudo armar la lista: " + (e && e.message));
  }
};
