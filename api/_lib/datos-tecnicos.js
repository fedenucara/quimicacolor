// Datos técnicos que no están en productos-data.js, por SKU: el Colour Index
// de los pigmentos en polvo y sus aplicaciones. Los completa Fede con la
// planilla "Pigmentos - CI y aplicaciones" (sistema/planilla-pigmentos.mjs).
//
//   ci            Colour Index ("PY3"); null si es pigmento de efecto (perlado, fluo, fosforescente)
//   luz           solidez a la luz, escala de lana azul 1–8 (si no está, se toma de la ficha técnica)
//   calor         estabilidad al calor en °C (ídem)
//   aplicaciones  por uso: true = habitual (punto lleno), "reservas" = posible (punto vacío)
//                 usos: pinturas, tintas, plasticos, caucho, construccion, textil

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
};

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

// Lo que sale de las fichas técnicas (fichas/*.pdf): solidez a la luz (1–8), estabilidad al calor (°C),
// aplicaciones. Lo genera sistema/datos-de-fichas.mjs; se vuelve a correr cuando cambia una ficha.
const FICHAS = require("./datos-fichas.json");

/** Datos técnicos de un SKU: lo cargado a mano en DATOS pisa lo de la ficha. */
function datosDe(sku) {
  const f = FICHAS[sku] || {};
  return { luz: f.luz ?? null, calor: f.calor ?? null, ...(DATOS[sku] || {}) };
}

module.exports = { DATOS, APLICACIONES, MUESTRAS_PIGMENTOS, FICHAS, nombreCi, datosDe };
