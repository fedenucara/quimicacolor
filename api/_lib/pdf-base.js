// Piezas comunes de los PDF con membrete de Química Color (lista de precios,
// catálogo técnico): datos del membrete, medidas, Helvetica con WinAnsiEncoding
// para los acentos, primitivas de texto y el empaquetado final con el logo
// como JPEG (DCTDecode). Misma técnica que las planillas de RUO.

const LOGO = require("./logo-pdf");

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


/** Pone el pie en cada página (contacto a la izquierda, "Hoja i de n" a la derecha) y arma el archivo PDF. `apaisada`: A4 horizontal. */
function empaquetar(paginas, { apaisada = false } = {}) {
  const ancho = apaisada ? ALTO : ANCHO, alto = apaisada ? ANCHO : ALTO;
  const der = ancho - MARGEN;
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
    objetos.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ancho} ${alto}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Im1 5 0 R >> >> /Contents ${PRIMERA + 1 + i * 2} 0 R >>`);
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

module.exports = { QC, ANCHO, ALTO, MARGEN, FILA, PIE_ALTO, GRIS, GRIS_CLARO, AZUL, LOGO, medir, cadena, entrar, partir, num, texto, textoDer, rgb, col, empaquetar };
