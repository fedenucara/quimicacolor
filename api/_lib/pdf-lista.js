// La lista de precios en PDF, escrita a mano (sin librerías), con el membrete
// de Química Color. Las piezas comunes (membrete, fuentes, pie) están en pdf-base.js.
//
// Entrada: { rubro, grupos:[{ titulo, items:[producto] }], fecha }.
// Cada producto va en un renglón: muestra de color, nombre, código, Colour
// Index, precios por kilo a 1 / 5 / 10 kg (o uno solo si el rubro no tiene
// escala por cantidad) y, si es destacado, su etiqueta.

const { precioKg, colourIndex, MUESTRAS } = require("./catalogo");
const { QC, LOGO, ANCHO, ALTO, MARGEN, FILA, PIE_ALTO, GRIS, GRIS_CLARO, AZUL, medir, texto, textoDer, entrar, partir, num, rgb, col, empaquetar } = require("./pdf-base");

const usd = (v) => (v == null ? "Consultar" : v.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

/** Precios por kilo de un producto: tres columnas (1 / 5 / 10 kg) o una sola si no hay escala. */
function preciosDe(p, escala) {
  if (p.stock === "nostock") return escala ? ["Sin stock", "", ""] : ["Sin stock"];
  if (p.precio == null) {
    // Sin precio base: si hay un precio manual para algún tamaño, va con el tamaño entre paréntesis.
    const tam = [25, 20, 10, 5, 4].find((k) => p["precio" + k] != null);
    const especial = tam ? `${usd(p["precio" + tam])} (${tam} kg)` : "";
    if (!escala) return [especial || "Consultar"];
    return tam ? ["Consultar", "", especial] : ["Consultar", "", ""];
  }
  if (!escala) return [usd(p.precio)];
  return [usd(precioKg(p, 1)), usd(precioKg(p, 5)), usd(precioKg(p, 10))];
}

function armarPdf({ rubro, grupos, fecha }) {
  const util = ANCHO - 2 * MARGEN;
  const der = MARGEN + util;
  const destacados = rubro.destacados || {};
  const gruposDest = rubro.grupos || [];
  const colorGrupo = (id) => col((gruposDest.find((g) => g.id === id) || {}).color || [0.3, 0.3, 0.3]);
  const nombreGrupo = (id) => (gruposDest.find((g) => g.id === id) || {}).nombre || id;
  const etiquetaDe = (id) => ({ primario: "PRIMARIO", secundario: "SECUNDARIO", base: "BASE" })[id] || nombreGrupo(id).toUpperCase();

  // Columnas: muestra | producto | código | C.I. | 1 kg | 5 kg | 10 kg+ | etiqueta
  // (con escala === false, una sola columna de precio: USD / kg)
  const escala = rubro.escala !== false;
  const conEtiqueta = Object.keys(destacados).length > 0;
  const cols = [
    { titulo: "", ancho: 22 },
    { titulo: "Producto", ancho: 112 },
    { titulo: "Código", ancho: 70 },
    { titulo: "C.I.", ancho: 72 },
    ...(escala
      ? [{ titulo: "1 kg", ancho: 56, der: true }, { titulo: "5 kg", ancho: 56, der: true }, { titulo: "10 kg o más", ancho: 68, der: true }]
      : [{ titulo: "USD / kg", ancho: 84, der: true }]),
  ];
  if (conEtiqueta) cols.push({ titulo: "", ancho: 60 });
  const suma = cols.reduce((s, c) => s + c.ancho, 0);
  cols[1].ancho += util - suma;

  const paginas = [];
  let actual = "", y = 0;

  const cabeceraTabla = () => {
    actual += `0.12 0.12 0.12 rg ${num(MARGEN)} ${num(y - 6)} ${num(util)} ${FILA} re f 1 1 1 rg\n`;
    let x = MARGEN;
    for (const c of cols) {
      if (c.titulo) actual += texto(c.der ? x + c.ancho - 6 - medir(c.titulo, 8.5, true) : x + 6, y, c.titulo, 8.5, true);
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
    actual += textoDer(der, yd, "Lista de precios", 20, true); yd -= 17;
    actual += `${AZUL} rg\n` + textoDer(der, yd, rubro.nombre, 12, true) + "0 0 0 rg\n"; yd -= 15;
    actual += `${GRIS} rg\n` + textoDer(der, yd, `Precios al ${fecha}`, 9.5) + "0 0 0 rg\n"; yd -= 12;

    y = Math.min(yl, yd) - 4;
    actual += `${AZUL} RG 1.5 w ${num(MARGEN)} ${num(y)} m ${num(der)} ${num(y)} l S\n`;
    y -= 18;

    actual += `${GRIS} rg\n`;
    const leyenda = "Precios en dólares (USD) por kilo, más IVA (Factura A). Se facturan al dólar oficial vendedor del día de pago."
      + (escala ? " Descuento del 5 % desde 5 kg y del 10 % desde 10 kg del mismo producto, salvo precio especial indicado." : "");
    for (const l of partir(leyenda, util, 9)) { actual += texto(MARGEN, y, l, 9); y -= 12; }
    if (rubro.intro) { y -= 3; for (const l of partir(rubro.intro, util, 9)) { actual += texto(MARGEN, y, l, 9); y -= 12; } }
    actual += "0 0 0 rg\n";

    // El cuadro "Para arrancar": los destacados por grupo, con su color.
    if (gruposDest.length > 0) {
      const porGrupo = gruposDest.map((g) => ({
        g,
        nombres: Object.entries(destacados).filter(([, d]) => d.grupo === g.id).sort((a, b) => a[1].orden - b[1].orden)
          .map(([sku]) => { const p = grupos.flatMap((x) => x.items).find((p) => p.sku === sku); return p ? p.nombre : sku; }),
      }));
      const altoCuadro = 30 + porGrupo.length * 26;
      y -= 6;
      actual += `0.96 0.97 0.99 rg ${num(MARGEN)} ${num(y - altoCuadro)} ${num(util)} ${num(altoCuadro)} re f\n`;
      actual += `${AZUL} rg ${num(MARGEN)} ${num(y - altoCuadro)} 4 ${num(altoCuadro)} re f\n`;
      let yc = y - 16;
      actual += `${AZUL} rg\n` + texto(MARGEN + 14, yc, "PARA ARRANCAR", 9.5, true) + "0 0 0 rg\n";
      actual += `${GRIS} rg\n` + texto(MARGEN + 14 + medir("PARA ARRANCAR", 9.5, true) + 8, yc, "con estos colores se cubre la carta básica; después se amplía.", 9) + "0 0 0 rg\n";
      yc -= 19;
      for (const { g, nombres } of porGrupo) {
        actual += `${col(g.color)} rg ${num(MARGEN + 14)} ${num(yc - 1)} 8 8 re f 0 0 0 rg\n`;
        actual += texto(MARGEN + 28, yc, g.nombre + ":", 9.5, true);
        const xN = MARGEN + 28 + medir(g.nombre + ":", 9.5, true) + 6;
        actual += texto(xN, yc, nombres.join("  ·  "), 9.5);
        if (g.detalle) { actual += `${GRIS} rg\n` + texto(MARGEN + 28, yc - 11, g.detalle, 8) + "0 0 0 rg\n"; }
        yc -= 26;
      }
      y -= altoCuadro + 16;
    } else {
      y -= 8;
    }
  };

  const nuevaPagina = (primera) => {
    if (actual) paginas.push(actual);
    actual = "";
    y = ALTO - MARGEN - 10;
    if (primera) membrete();
    else {
      actual += `${GRIS} rg\n` + texto(MARGEN, y, `Lista de precios · ${rubro.nombre} (sigue)`, 9.5) + textoDer(der, y, `Precios al ${fecha}`, 9.5) + "0 0 0 rg\n";
      y -= 22;
    }
    cabeceraTabla();
  };

  nuevaPagina(true);

  for (const grupo of grupos) {
    if (grupo.items.length === 0) continue;
    if (y < MARGEN + PIE_ALTO + FILA * 3) nuevaPagina(false);
    // Título de la familia.
    y -= 4;
    actual += `${AZUL} rg\n` + texto(MARGEN + 6, y, grupo.titulo, 10, true) + "0 0 0 rg\n";
    actual += `0.75 0.75 0.75 RG 0.5 w ${num(MARGEN)} ${num(y - 5)} m ${num(der)} ${num(y - 5)} l S\n`;
    y -= FILA;

    grupo.items.forEach((p, i) => {
      if (y < MARGEN + PIE_ALTO + 6) nuevaPagina(false);
      const dest = p.sku && destacados[p.sku];
      if (dest) actual += `0.995 0.96 0.92 rg ${num(MARGEN)} ${num(y - 6)} ${num(util)} ${FILA} re f 0 0 0 rg\n`;
      else if (i % 2 === 1) actual += `0.955 0.955 0.955 rg ${num(MARGEN)} ${num(y - 6)} ${num(util)} ${FILA} re f 0 0 0 rg\n`;
      if (dest) actual += `${colorGrupo(dest.grupo)} rg ${num(MARGEN)} ${num(y - 6)} 3 ${FILA} re f 0 0 0 rg\n`;

      const { ci, conc } = colourIndex(p);
      const muestra = p.sku && MUESTRAS[p.sku];
      const precios = preciosDe(p, escala);
      const celdas = ["", p.nombre + (p.liquido ? " (líquido)" : ""), p.sku || "", ci + (conc ? " " + conc : ""), ...precios];
      if (conEtiqueta) celdas.push(dest ? etiquetaDe(dest.grupo) : "");
      let x = MARGEN;
      celdas.forEach((celda, k) => {
        const c = cols[k];
        if (k === 0) {
          if (muestra) actual += `${rgb(muestra)} rg 0.6 0.6 0.6 RG 0.4 w ${num(x + 7)} ${num(y - 3)} 10 10 re B 0 0 0 rg\n`;
        } else if (conEtiqueta && k === celdas.length - 1) {
          if (celda) {
            const w = medir(celda, 6.5, true) + 8;
            actual += `${colorGrupo(dest.grupo)} rg ${num(x + c.ancho - w - 4)} ${num(y - 3)} ${num(w)} 11 re f 1 1 1 rg\n`;
            actual += texto(x + c.ancho - w, y, celda, 6.5, true) + "0 0 0 rg\n";
          }
        } else {
          const negrita = k === 1 && !!dest;
          const t = entrar(celda, c.ancho - (c.der ? 8 : 12), 9.5, negrita);
          if (k === 4 && celda === "Consultar") actual += `${GRIS} rg\n`;
          actual += texto(c.der ? x + c.ancho - 6 - medir(t, 9.5, negrita) : x + 6, y, t, 9.5, negrita);
          if (k === 4 && celda === "Consultar") actual += "0 0 0 rg\n";
        }
        x += c.ancho;
      });
      y -= FILA;
    });
  }

  // Notas finales.
  const notas = [
    ...(rubro.minimo ? [`Pedido mínimo: ${rubro.minimo}.`] : []),
    "Envases: baldes de 1, 4, 5, 10 y 20 kg (dispersiones); bolsas y cajas (pigmentos y colorantes). Las cantidades son por producto.",
    "Envíos a todo el país por Andreani, con cotización al momento del pedido, o retiro sin cargo en Villa Martelli.",
    "Ficha técnica de cada producto en quimicacolor.com.ar/productos. Los precios pueden cambiar sin aviso; consultá antes de pedir.",
  ];
  const altoNotas = 14 + notas.reduce((s, n) => s + partir(n, util, 8.5).length * 11 + 3, 0);
  if (y - altoNotas < MARGEN + PIE_ALTO) nuevaPagina(false);
  y -= 6;
  actual += `0.6 0.6 0.6 RG 0.6 w ${num(MARGEN)} ${num(y + 8)} m ${num(der)} ${num(y + 8)} l S\n`;
  y -= 8;
  actual += `${GRIS} rg\n`;
  for (const n of notas) { for (const l of partir(n, util, 8.5)) { actual += texto(MARGEN, y, l, 8.5); y -= 11; } y -= 3; }
  actual += "0 0 0 rg\n";
  paginas.push(actual);

  return empaquetar(paginas);
}

module.exports = { armarPdf, QC };
