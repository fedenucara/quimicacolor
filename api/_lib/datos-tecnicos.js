// Datos técnicos que no están en productos-data.js, por SKU: el Colour Index
// de los pigmentos en polvo y sus aplicaciones, y lo que falte de los
// colorantes. Los completa Fede con las planillas de sistema/planilla-pigmentos.mjs
// y sistema/planilla-colorantes.mjs.
//
//   ci            Colour Index ("PY3"); null si es pigmento de efecto (perlado, fluo, fosforescente)
//   luz           solidez a la luz, escala de lana azul 1–8 (si no está, se toma de la ficha técnica)
//   calor         estabilidad al calor en °C (ídem)
//   aplicaciones  pigmentos, por uso: true = habitual (punto lleno), "reservas" = posible (punto vacío)
//                 usos: pinturas, tintas, plasticos, caucho, construccion, textil
//   ciNombre      colorantes: nombre genérico ("Acid Blue 1"); ciNum: número de constitución (42045)
//   mezcla        colorantes que son mezcla y no tienen C.I. propio: los componentes, sin proporciones
//                 (["Acid Orange 7", "Acid Blue 9"]); la celda dice "Mezcla (ver nota)" y el pie los lista
//   usos          colorantes: texto corto ("Limpieza · Tintas · Capilar")
//   clase         colorantes: familia química corta ("Monoazoico", "Xanteno"); solub: solubilidad en agua fría en g/L ("70-80")
//   naoh, hcl     colorantes: efecto de NaOH 5 % y HCl 5 %: "estable" (sin cambio), "vira" (cambia de color) o "insoluble"
// Lo que no se carga acá se toma de la ficha técnica (datos-fichas.json).

const APLICACIONES = [
  { id: "pinturas", titulo: "Pint." },
  { id: "tintas", titulo: "Tintas" },
  { id: "plasticos", titulo: "Plást." },
  { id: "caucho", titulo: "Caucho" },
  { id: "construccion", titulo: "Constr." },
  { id: "textil", titulo: "Textil" },
];

// C.I. deducido del nombre (a confirmar por Fede); las aplicaciones quedan vacías hasta que llegue la planilla.
const DATOS = {
  "PG-AMA-01": { ci: "PY1" }, "PG-AMA-02": { ci: "PY3" }, "PG-AMA-03": { ci: "PY12" },
  "PG-AZU-01": { ci: "PB15:0" }, "PG-AZU-03": { ci: "PB15:3" },
  "PG-NAR-01": { ci: "PO5" }, "PG-NAR-02": { ci: "PO13" },
  "PG-ROJ-01": { ci: "PR2" }, "PG-ROJ-02": { ci: "PR8" }, "PG-ROJ-03": { ci: "PR22" }, "PG-ROJ-04": { ci: "PR48:2" },
  "PG-ROJ-05": { ci: "PR57:1" }, "PG-ROJ-06": { ci: "PR112" }, "PG-ROS-01": { ci: "PR122" },
  "PG-VER-01": { ci: "PG7" }, "PG-VIO-01": { ci: "PV23" },
  "PG-BLA-01": { ci: "PW6" }, "PG-AMA-07": { ci: "PY42" }, "PG-ROJ-07": { ci: "PR101" }, "PG-AZU-04": { ci: "PB29" },
  // Colorantes que son mezcla (según su ficha técnica)
  "CG-NEG-01": { mezcla: ["Solvent Yellow 56", "Solvent Red 24", "Solvent Blue 35"] },
};

/** Familia química corta para la columna del catálogo: "Monoazoico (pirazolona)" → "Monoazoico"; "Mezcla de colorantes" → "Mezcla". */
function claseCorta(clase) {
  if (!clase) return null;
  const c = clase.replace(/\s*\(.*$/, "").trim();
  if (/^mezcla/i.test(c)) return "Mezcla";
  if (/^directo$/i.test(c)) return null; // la ficha de Amarillo PG no dice la familia química
  return c;
}

const NOMBRES_CI = { PY: "Pigment Yellow", PO: "Pigment Orange", PR: "Pigment Red", PG: "Pigment Green", PV: "Pigment Violet", PW: "Pigment White", PB: "Pigment Blue" };

/** "PY3" → "Pigment Yellow 3". PB7 y PB11 son negros (negro de humo, óxido de hierro negro). */
function nombreCi(ci) {
  const m = (ci || "").match(/^([A-Z]{1,2})(\d+(?::\d+)?)$/);
  if (!m) return "";
  if (m[1] === "PB" && (m[2] === "7" || m[2] === "11")) return "Pigment Black " + m[2];
  return NOMBRES_CI[m[1]] ? `${NOMBRES_CI[m[1]]} ${m[2]}` : ci;
}

// Color de muestra de cada pigmento en polvo, sacado de la foto del producto (el montoncito de pigmento).
// Los blancos y perlados plateados van a mano porque la foto no tiene color.
const MUESTRAS_PIGMENTOS = {
  "PG-AMA-01": "#F4B801", "PG-AMA-02": "#FADD02", "PG-AMA-03": "#FAC201", "PG-AZU-01": "#1738A1", "PG-AZU-03": "#18319C",
  "PG-NAR-01": "#FD5301", "PG-NAR-02": "#FD6202", "PG-ROJ-01": "#DA110D", "PG-ROJ-02": "#D81418", "PG-ROJ-03": "#DF0B18",
  "PG-ROJ-04": "#BB0C27", "PG-ROJ-05": "#C90727", "PG-ROJ-06": "#DF0809", "PG-ROS-01": "#BE0B36", "PG-VER-01": "#297C44", "PG-VIO-01": "#5D1685",
  "PG-BLA-01": "#F4F4F4", "PG-AMA-07": "#D4860F", "PG-ROJ-07": "#A74126", "PG-AZU-04": "#1323B3", "PG-VER-02": "#B4E155",
  "PP-100": "#DCDCDF", "PP-163": "#D6D6D9", "PP-219": "#E2E0E6", "PP-231": "#D8DED0", "PP-300": "#EBA511", "PP-303": "#DF7E10", "PP-502": "#B05B30", "PP-504": "#9E2D39",
  "PF-AMA-01": "#F3F903", "PF-AZU-01": "#0149F2", "PF-CEL-01": "#01B2FA", "PF-ROS-02": "#F2038C", "PF-NAR-01": "#FEAD02", "PF-NAR-02": "#FE2D01",
  "PF-ROJ-01": "#FC040B", "PF-ROS-01": "#FC0E8A", "PF-VER-01": "#94F502", "PF-VIO-01": "#C50BAA",
};

// Color de muestra de cada colorante: el del cuadrado de su ficha técnica (el tono en solución, no el
// polvo: la Rodamina en polvo es verde). Los que no tienen ficha van a mano, a partir de la foto.
const MUESTRAS_COLORANTES = {
  // de la ficha
  "CA-AMA-01": "#F5C800", "CA-AMA-01-40L": "#F2C200", "CA-AMA-03": "#E8D200", "CA-AMA-03-LIQ": "#D9E021", "CA-AZU-01": "#1E5FD0",
  "CA-NAR-01": "#F2761D", "CA-ROJ-01": "#D7192D", "CA-ROS-01": "#E0218A", "CA-ROS-01-LIQ": "#E5207F", "CA-VER-01": "#1E9E5A", "CA-VER-02": "#1E9E5A",
  "CB-AMA-01": "#F2D31B", "CB-ROS-01": "#E8247E", "CR-AZU-01": "#1D47B8", "CR-TUR-01": "#0E8FA8",
  "CD-AMA-01": "#F7D117", "CD-AZU-01": "#1F4FA8", "CD-TUR-01": "#0F8FB5",
  "CG-AMA-01": "#F28A1B", "CG-AMA-02": "#F2C21B", "CG-AZU-01": "#1E3F9E", "CG-NEG-01": "#1B1B1F", "CG-ROJ-01": "#C81E1E",
  // a mano
  "CA-AZU-04": "#2448C0", "CA-NEG-01": "#1E1E22", "CA-NEG-02": "#232323", "CA-PAR-02": "#8A4A1A", "CA-VIO-01": "#6A2BB5",
  "CA-AMA-03-100L": "#E0DA10", "CA-VER-05-LIQ": "#5FC81E", "CA-AZU-01-40L": "#1E5FD0", "CA-ROJ-01-40L": "#D7192D", "CA-VER-01-40L": "#1E9E5A", "CA-VIO-01-40L": "#6A2BB5",
  "CR-ROJ-01": "#D81E3C", "CR-AMA-01": "#F2CC1B", "CR-NAR-01": "#F07A1E", "CR-VER-01": "#22B35A",
  "CB-AZU-02": "#1E4FB8", "CB-AZU-01": "#2A2EA8", "CB-NAR-01": "#F0701E", "CB-NEG-01": "#1C1C20", "CB-ROJ-01": "#DC1E28", "CB-VER-01": "#1FA87A", "CB-VIO-01": "#7A22B8", "CB-NEG-02": "#202024",
  "CG-PAR-01": "#6E3A1A", "CG-VER-01": "#5A7A24", "CD-AZU-01-LIQ": "#1F4FA8",
};

// Usos de un colorante, resumidos desde los renglones de "Aplicaciones" de su ficha (en este orden).
const USOS = [
  [/limpieza|detergente/, "Limpieza"],
  [/anticongelante/, "Anticong."],
  [/tinta|marcador/, "Tintas"],
  [/papel|cart[oó]n/, "Papel"],
  [/fibra|estampado|textil|seda|lana|algod[oó]n/, "Textil"],
  [/cuero/, "Cuero"],
  [/capilar/, "Capilar"],
  [/trazado|p[eé]rdidas/, "Trazador"],
  [/hidrocarburo|combustible|aceite/, "Combustibles"],
  [/cera|vela|grasa/, "Ceras"],
  [/barniz|laca|resina/, "Barnices"],
  [/pomada/, "Betunes"], // sólo cuando es un renglón propio ("betunes y pomadas para calzado"); "ceras, grasas, velas y betunes" ya cuenta como Ceras
  [/jab[oó]n/, "Jabones"],
  [/pintura/, "Pinturas"],
];
function usosDe(lineas) {
  const t = (lineas || []).join(" ").toLowerCase();
  return USOS.filter(([re]) => re.test(t)).map(([, nombre]) => nombre).join(" · ");
}

// Lo que sale de las fichas técnicas (fichas/*.pdf): solidez a la luz (1–8), estabilidad al calor (°C),
// aplicaciones y, en colorantes, Colour Index (nombre y número), clase y solubilidad.
// Lo genera sistema/datos-de-fichas.mjs; se vuelve a correr cuando cambia una ficha.
const FICHAS = require("./datos-fichas.json");

// Un colorante líquido sin ficha propia (Azul VT40L, Fluoresceína Liq., Azul GL-D) es el mismo colorante
// que su polvo: hereda la ficha del SKU base.
const skuBase = (sku) => sku.replace(/-(40L|LIQ|100L)$/, "");

/** Datos técnicos de un SKU: lo cargado a mano en DATOS pisa lo de la ficha. */
function datosDe(sku) {
  const propia = FICHAS[sku];
  // Si el líquido tiene ficha propia pero le falta un dato (Rojo BAL 2000 sin solidez), lo toma del polvo.
  const conDato = Object.fromEntries(Object.entries(propia || {}).filter(([, v]) => v != null && !(Array.isArray(v) && v.length === 0)));
  const f = { ...(FICHAS[skuBase(sku)] || {}), ...conDato };
  return {
    luz: f.luz ?? null,
    calor: f.calor ?? null,
    ciNombre: f.ciNombre ?? null,
    ciNum: f.ciNum ?? null,
    clase: claseCorta(f.clase),
    solub: f.solubAgua ?? null,
    naoh: f.naoh ?? null,
    hcl: f.hcl ?? null,
    usos: usosDe(f.aplicaciones),
    heredado: !propia && !!FICHAS[skuBase(sku)],
    ...(DATOS[sku] || {}),
  };
}

module.exports = { DATOS, APLICACIONES, MUESTRAS_PIGMENTOS, MUESTRAS_COLORANTES, FICHAS, nombreCi, usosDe, datosDe };
