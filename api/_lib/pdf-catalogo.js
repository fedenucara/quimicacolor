// El catálogo técnico en PDF (sin precios), con el membrete de Química Color.
// Las piezas comunes están en pdf-base.js; la lista de precios es pdf-lista.js.
//
// Entrada: { hoja, grupos:[{ titulo, items:[producto] }], fecha }.
// Cada producto va en un renglón: muestra de color, nombre, código y las
// columnas que pida la hoja (hojas-catalogo.js): Colour Index, nombre del
// pigmento, concentración, bases o la grilla de aplicaciones con puntos.

const { colourIndex, MUESTRAS } = require("./catalogo");
const { APLICACIONES, MUESTRAS_PIGMENTOS, MUESTRAS_COLORANTES, nombreCi, datosDe } = require("./datos-tecnicos");
const { QC, LOGO, ANCHO: A4_ANCHO, ALTO: A4_ALTO, MARGEN, FILA, PIE_ALTO, GRIS, AZUL, medir, texto, textoDer, entrar, partir, num, rgb, empaquetar } = require("./pdf-base");

/** Colour Index y concentración de un producto: de la descripción (dispersiones) o de datos-tecnicos.js (pigmentos). */
function tecnico(p) {
  const d = colourIndex(p);
  const extra = datosDe(p.sku);
  const ci = d.ci || extra.ci || "";
  const efecto = !ci && { Fluorescente: "Fluorescente", Perlado: "Perlado (efecto)", Fosforescente: "Fosforescente" }[p.subcategoria];
  // Un colorante que es mezcla no tiene Colour Index propio: la celda remite a la nota al pie, que lista de qué está hecho.
  const mezcla = Array.isArray(extra.mezcla) && extra.mezcla.length ? extra.mezcla : null;
  const colorante = extra.ciNombre ? extra.ciNombre + (extra.ciNum ? ` · ${extra.ciNum}` : "") : mezcla ? "Mezcla (ver nota)" : /mezcla/i.test(extra.clase || "") ? "Mezcla de colorantes" : "";
  return { ci, pigmento: ci ? nombreCi(ci) : efecto || "", conc: d.conc, luz: extra.luz, calor: extra.calor, aplicaciones: extra.aplicaciones || {}, colorante, mezcla, clase: extra.clase || "", solub: extra.solub || "", naoh: extra.naoh, hcl: extra.hcl, usos: extra.usos || "" };
}

const basesDe = (p) => (p.skuVsl ? "Acuosa · Vaselina" : "Acuosa");

function armarCatalogo({ hoja, grupos, fecha }) {
  const apaisada = !!hoja.apaisada; // A4 horizontal cuando la hoja tiene muchas columnas (colorantes)
  const ANCHO = apaisada ? A4_ALTO : A4_ANCHO, ALTO = apaisada ? A4_ANCHO : A4_ALTO;
  const util = ANCHO - 2 * MARGEN;
  const der = MARGEN + util;
  const pide = (c) => hoja.columnas.includes(c);
  const ancho = (id, base) => (hoja.anchos || {})[id] ?? base; // la hoja puede fijar anchos propios
  const cuerpoDe = (id) => (hoja.cuerpos || {})[id]; // y el tamaño de letra de alguna columna

  const cols = [{ id: "muestra", titulo: "", ancho: 22 }, { id: "nombre", titulo: "Producto", ancho: 100 }, { id: "codigo", titulo: "Código", ancho: ancho("codigo", pide("aplicaciones") ? 66 : 70) }];
  if (pide("ci")) cols.push({ id: "ci", titulo: "C.I.", ancho: pide("aplicaciones") ? 46 : 54 });
  if (pide("pigmento")) cols.push({ id: "pigmento", titulo: "Pigmento", ancho: 106, cuerpo: 9 });
  if (pide("colorante")) cols.push({ id: "colorante", titulo: "Colour Index · C.I. N°", ancho: ancho("colorante", 112), cuerpo: 8.5 });
  if (pide("clase")) cols.push({ id: "clase", titulo: "Clase", ancho: ancho("clase", 72), cuerpo: 8 });
  if (pide("conc")) cols.push({ id: "conc", titulo: "Conc.", ancho: 42, der: true });
  if (pide("solub")) cols.push({ id: "solub", titulo: "Solub. g/L", ancho: ancho("solub", 46), centro: true, chico: true, cuerpo: 8.5 });
  if (pide("luz")) cols.push({ id: "luz", titulo: "Luz 1-8", ancho: ancho("luz", pide("aplicaciones") ? 40 : 46), centro: true, chico: pide("aplicaciones") || !!hoja.anchos });
  if (pide("calor")) cols.push({ id: "calor", titulo: "Calor °C", ancho: ancho("calor", 44), centro: true, chico: true, cuerpo: cuerpoDe("calor") });
  if (pide("naoh")) cols.push({ id: "naoh", titulo: "NaOH 5%", ancho: ancho("naoh", 40), centro: true, chico: true });
  if (pide("hcl")) cols.push({ id: "hcl", titulo: "HCl 5%", ancho: ancho("hcl", 36), centro: true, chico: true });
  if (pide("bases")) cols.push({ id: "bases", titulo: "Bases", ancho: 90 });
  if (pide("usos")) cols.push({ id: "usos", titulo: "Usos principales", ancho: ancho("usos", 160), cuerpo: 8 });
  if (pide("aplicaciones")) for (const a of APLICACIONES) cols.push({ id: "ap:" + a.id, titulo: a.titulo, ancho: 34, centro: true, chico: true });
  cols[1].ancho += util - cols.reduce((s, c) => s + c.ancho, 0); // el nombre se queda con lo que sobra

  const paginas = [];
  const mezclas = []; // "Negro HB = Acid Orange 7 + Acid Blue 9", para la nota al pie
  let actual = "", y = 0;

  /** Un punto centrado en (cx, cy): lleno (gris oscuro) o sólo el contorno. */
  const punto = (cx, cy, lleno) => {
    const r = 3.2, k = 0.5523 * r;
    const circulo = `${num(cx + r)} ${num(cy)} m ${num(cx + r)} ${num(cy + k)} ${num(cx + k)} ${num(cy + r)} ${num(cx)} ${num(cy + r)} c ${num(cx - k)} ${num(cy + r)} ${num(cx - r)} ${num(cy + k)} ${num(cx - r)} ${num(cy)} c ${num(cx - r)} ${num(cy - k)} ${num(cx - k)} ${num(cy - r)} ${num(cx)} ${num(cy - r)} c ${num(cx + k)} ${num(cy - r)} ${num(cx + r)} ${num(cy - k)} ${num(cx + r)} ${num(cy)} c`;
    return lleno ? `0.12 0.12 0.12 rg ${circulo} f 0 0 0 rg\n` : `0.35 0.35 0.35 RG 0.8 w ${circulo} S\n`;
  };

  const cabeceraTabla = () => {
    actual += `0.12 0.12 0.12 rg ${num(MARGEN)} ${num(y - 6)} ${num(util)} ${FILA} re f 1 1 1 rg\n`;
    let x = MARGEN;
    for (const c of cols) {
      if (c.titulo) {
        const cuerpo = c.chico ? 7.5 : 8.5, w = medir(c.titulo, cuerpo, true);
        actual += texto(c.der ? x + c.ancho - 6 - w : c.centro ? x + (c.ancho - w) / 2 : x + 6, y, c.titulo, cuerpo, true);
      }
      x += c.ancho;
    }
    actual += "0 0 0 rg\n";
    y -= FILA;
  };

  const membrete = () => {
    const logoAlto = 46, logoAncho = (LOGO.ancho * logoAlto) / LOGO.alto;
    const arriba = ALTO - MARGEN;
    actual += `q ${num(logoAncho)} 0 0 ${num(logoAlto)} ${num(MARGEN)} ${num(arriba - logoAlto)} cm /Im1 Do Q\n`;
    let yl = arriba - logoAlto - 13;
    actual += `${GRIS} rg\n`;
    for (const d of [QC.rubro, QC.lugar, `${QC.mail} · ${QC.web}`, `WhatsApp ${QC.whatsapp}`]) { actual += texto(MARGEN, yl, d, 8.5); yl -= 11; }
    actual += "0 0 0 rg\n";

    let yd = arriba - 18;
    actual += textoDer(der, yd, "Catálogo técnico", 20, true); yd -= 17;
    actual += `${AZUL} rg\n` + textoDer(der, yd, hoja.nombre, 12, true) + "0 0 0 rg\n"; yd -= 15;
    actual += `${GRIS} rg\n` + textoDer(der, yd, `Edición ${fecha}`, 9.5) + "0 0 0 rg\n"; yd -= 12;

    y = Math.min(yl, yd) - 4;
    actual += `${AZUL} RG 1.5 w ${num(MARGEN)} ${num(y)} m ${num(der)} ${num(y)} l S\n`;
    y -= 18;
    if (hoja.intro) {
      actual += `${GRIS} rg\n`;
      for (const l of partir(hoja.intro, util, 9)) { actual += texto(MARGEN, y, l, 9); y -= 12; }
      actual += "0 0 0 rg\n";
    }
    y -= 8;
  };

  const nuevaPagina = (primera) => {
    if (actual) paginas.push(actual);
    actual = "";
    y = ALTO - MARGEN - 10;
    if (primera) membrete();
    else {
      actual += `${GRIS} rg\n` + texto(MARGEN, y, `Catálogo técnico · ${hoja.nombre} (sigue)`, 9.5) + textoDer(der, y, `Edición ${fecha}`, 9.5) + "0 0 0 rg\n";
      y -= 22;
    }
    cabeceraTabla();
  };

  nuevaPagina(true);

  for (const grupo of grupos) {
    if (grupo.items.length === 0) continue;
    if (y < MARGEN + PIE_ALTO + FILA * 3) nuevaPagina(false);
    y -= 4;
    const titulo = (hoja.titulos || {})[grupo.items[0].subcategoria] || grupo.titulo;
    actual += `${AZUL} rg\n` + texto(MARGEN + 6, y, titulo, 10, true) + "0 0 0 rg\n";
    actual += `0.75 0.75 0.75 RG 0.5 w ${num(MARGEN)} ${num(y - 5)} m ${num(der)} ${num(y - 5)} l S\n`;
    y -= FILA;
    const soloLiquidos = grupo.items.every((p) => p.liquido); // en un grupo de líquidos no hace falta aclararlo en cada renglón

    grupo.items.forEach((p, i) => {
      if (y < MARGEN + PIE_ALTO + 6) nuevaPagina(false);
      if (i % 2 === 1) actual += `0.955 0.955 0.955 rg ${num(MARGEN)} ${num(y - 6)} ${num(util)} ${FILA} re f 0 0 0 rg\n`;
      const t = tecnico(p);
      if (t.mezcla) mezclas.push(`${p.nombre} = ${t.mezcla.join(" + ")}`);
      const muestra = p.sku && (MUESTRAS[p.sku] || MUESTRAS_PIGMENTOS[p.sku] || MUESTRAS_COLORANTES[p.sku]);
      let x = MARGEN;
      for (const c of cols) {
        if (c.id === "muestra") {
          // La muestra ocupa toda la celda, como en los catálogos de pigmentos.
          if (muestra) actual += `${rgb(muestra)} rg 0.6 0.6 0.6 RG 0.4 w ${num(x + 3)} ${num(y - 5)} ${num(c.ancho - 6)} ${FILA - 2} re B 0 0 0 rg\n`;
        } else if (c.id.startsWith("ap:")) {
          // Grilla de aplicaciones: punto lleno = uso habitual, vacío = con reservas.
          const v = t.aplicaciones[c.id.slice(3)];
          if (v) actual += punto(x + c.ancho / 2, y + 3, v === true);
        } else if (c.id === "naoh" || c.id === "hcl") {
          // Efecto de NaOH / HCl al 5 %: punto lleno = sin cambio, vacío = cambia de color; "insol." si no se disuelve en agua.
          const v = t[c.id];
          if (v === "estable" || v === "vira") actual += punto(x + c.ancho / 2, y + 3, v === "estable");
          else if (v) { const s = v === "insoluble" ? "insol." : v; actual += `${GRIS} rg\n` + texto(x + (c.ancho - medir(s, 7)) / 2, y, s, 7) + "0 0 0 rg\n"; }
        } else {
          const celda = { nombre: p.nombre + (p.liquido && !soloLiquidos ? " (líquido)" : ""), codigo: p.sku || "", ci: t.ci, pigmento: t.pigmento, colorante: t.colorante, clase: t.clase, conc: t.conc, solub: t.solub, luz: t.luz, calor: t.calor, bases: basesDe(p), usos: t.usos }[c.id] ?? "";
          const cuerpo = c.cuerpo || 9.5;
          const s = entrar(String(celda), c.ancho - (c.der ? 8 : 12), cuerpo);
          const gris = (c.id === "ci" || c.id === "pigmento") && !t.ci;
          if (gris) actual += `${GRIS} rg\n`;
          actual += texto(c.der ? x + c.ancho - 6 - medir(s, cuerpo) : c.centro ? x + (c.ancho - medir(s, cuerpo)) / 2 : x + 6, y, s, cuerpo);
          if (gris) actual += "0 0 0 rg\n";
        }
        x += c.ancho;
      }
      y -= FILA;
    });
  }

  const notas = [...(hoja.notas || [])];
  if (mezclas.length) notas.push(`Mezclas: ${mezclas.join("; ")}. Se indican los componentes, no las proporciones.`);
  if (notas.length) {
    const altoNotas = 14 + notas.reduce((s, n) => s + partir(n, util, 8.5).length * 11 + 3, 0);
    if (y - altoNotas < MARGEN + 16) nuevaPagina(false); // las notas pueden bajar hasta casi el pie
    y -= 6;
    actual += `0.6 0.6 0.6 RG 0.6 w ${num(MARGEN)} ${num(y + 8)} m ${num(der)} ${num(y + 8)} l S\n`;
    y -= 8;
    actual += `${GRIS} rg\n`;
    for (const n of notas) { for (const l of partir(n, util, 8.5)) { actual += texto(MARGEN, y, l, 8.5); y -= 11; } y -= 3; }
    actual += "0 0 0 rg\n";
  }
  paginas.push(actual);
  return empaquetar(paginas, { apaisada });
}

module.exports = { armarCatalogo };
