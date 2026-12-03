// La lista de precios en PDF, escrita a mano (sin librerías), con el membrete
// de Química Color. Misma técnica que las planillas de RUO: Helvetica con
// WinAnsiEncoding para que salgan los acentos, y el logo como JPEG (DCTDecode).
//
// Entrada: { rubro, grupos:[{ titulo, items:[producto] }], fecha }.
// Cada producto va en un renglón: muestra de color, nombre, código, Colour
// Index, precios por kilo a 1 / 5 / 10 kg (o uno solo si el rubro no tiene
// escala por cantidad) y, si es destacado, su etiqueta.

const LOGO = require("./logo-pdf");
const { precioKg, colourIndex, MUESTRAS } = require("./catalogo");

const QC = {
  nombre: "Química Color",
  rubro: "Dispersiones · Pigmentos · Colorantes · Aditivos",
  lugar: "Villa Martelli, Buenos Aires",
  mail: "info@quimicacolor.com.ar",
  web: "quimicacolor.com.ar",
  whatsapp: "+54 11 3760-8638",
};

const ANCHO = 595.28, ALTO = 841.89, MARGEN = 40, FILA = 18, PIE_ALTO = 34;
const GRIS = "0.35 0.35 0.35", GRIS_CLARO = "0.55 0.55 0.55", AZUL = "0.16 0.33 0.62";

const ANCHOS = {
  " ": 278, "!": 278, "#": 556, "$": 556, "%": 889, "(": 333, ")": 333, ",": 278, "-": 333, ".": 278, "/": 278, ":": 278, "·": 278, "+": 584, "°": 400, "@": 1015,
  "0": 556, "1": 556, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556, "7": 556, "8": 556, "9": 556,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
};
function medir(t, cuerpo, negrita = false) {
  let w = 0;
  for (const ch of t) w += ANCHOS[ch.normalize("NFD")[0] || ch] ?? 556;
  return (w * cuerpo * (negrita ? 1.05 : 1)) / 1000;
}
function cadena(t) {
  const limpio = String(t).replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...").replace(/×/g, "x").replace(/★/g, "*");
  let s = "";
  for (const ch of limpio) s += (ch.codePointAt(0) || 63) <= 255 ? ch : "?";
  return "(" + s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)") + ")";
}
function entrar(t, ancho, cuerpo, negrita = false) {
  if (medir(t, cuerpo, negrita) <= ancho) return t;
  let s = t;
  while (s.length > 1 && medir(s + "...", cuerpo, negrita) > ancho) s = s.slice(0, -1);
  return s + "...";
}
function partir(t, ancho, cuerpo) {
  const lineas = []; let linea = "";
  for (const palabra of t.split(/\s+/)) {
    const prueba = linea ? linea + " " + palabra : palabra;
    if (medir(prueba, cuerpo) > ancho && linea) { lineas.push(linea); linea = palabra; } else linea = prueba;
  }
  if (linea) lineas.push(linea);
  return lineas;
}
const num = (v) => (Math.round(v * 100) / 100).toString();
const texto = (x, y, t, cuerpo, negrita = false) => `BT /${negrita ? "F2" : "F1"} ${cuerpo} Tf ${num(x)} ${num(y)} Td ${cadena(t)} Tj ET\n`;
const textoDer = (xDer, y, t, cuerpo, negrita = false) => texto(xDer - medir(t, cuerpo, negrita), y, t, cuerpo, negrita);
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${num(((n >> 16) & 255) / 255)} ${num(((n >> 8) & 255) / 255)} ${num((n & 255) / 255)}`; };
const col = (arr) => arr.map(num).join(" ");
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

  const contacto = `${QC.nombre} · ${QC.lugar} · ${QC.mail} · ${QC.web} · WhatsApp ${QC.whatsapp}`;
  const conPie = paginas.map((contenido, i) => {
    const yp = MARGEN - 6;
    return contenido + `0.8 0.8 0.8 RG 0.6 w ${num(MARGEN)} ${num(yp + 12)} m ${num(der)} ${num(yp + 12)} l S\n${GRIS_CLARO} rg\n` +
      texto(MARGEN, yp, contacto, 7.5) + textoDer(der, yp, `Hoja ${i + 1} de ${paginas.length}`, 7.5) + "0 0 0 rg\n";
  });

  const objetos = [];
  const PRIMERA = 6;
  objetos.push("<< /Type /Catalog /Pages 2 0 R >>");
  objetos.push(`<< /Type /Pages /Kids [${conPie.map((_, i) => `${PRIMERA + i * 2} 0 R`).join(" ")}] /Count ${conPie.length} >>`);
  objetos.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objetos.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const jpeg = Buffer.from(LOGO.jpegBase64, "base64").toString("latin1");
  objetos.push(`<< /Type /XObject /Subtype /Image /Width ${LOGO.ancho} /Height ${LOGO.alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n${jpeg}\nendstream`);
  conPie.forEach((contenido, i) => {
    objetos.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Im1 5 0 R >> >> /Contents ${PRIMERA + 1 + i * 2} 0 R >>`);
    objetos.push(`<< /Length ${Buffer.byteLength(contenido, "latin1")} >>\nstream\n${contenido}endstream`);
  });
  let salida = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offs = [];
  objetos.forEach((o, i) => { offs.push(Buffer.byteLength(salida, "latin1")); salida += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = Buffer.byteLength(salida, "latin1");
  salida += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n` + offs.map((d) => `${String(d).padStart(10, "0")} 00000 n \n`).join("");
  salida += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(salida, "latin1");
}

module.exports = { armarPdf, QC };
