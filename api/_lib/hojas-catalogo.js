// Las hojas del catálogo técnico (sin precios): qué productos entran en cada
// una y qué columnas se muestran. Aparecen en /listas y en /catalogo/<id>.pdf.
//
//   categorias   qué categorías del catálogo entran
//   columnas     "ci" (Colour Index), "pigmento" (nombre del C.I., ej. Pigment Yellow 3),
//                "colorante" (nombre y número del C.I. de un colorante: Acid Blue 1 · 42045),
//                "conc" (concentración de la pasta), "bases" (acuosa / vaselina),
//                "luz" (solidez a la luz 1–8), "calor" (estabilidad al calor, °C),
//                "usos" (texto corto con los usos principales, de la ficha técnica),
//                "clase" (familia química), "solub" (solubilidad en agua, g/L),
//                "naoh" y "hcl" (efecto de NaOH / HCl al 5 %: punto lleno sin cambio, vacío vira, "insol."),
//                "aplicaciones" (grilla con puntos: pinturas, tintas, plásticos, caucho, construcción, textil)
//   apaisada     (opcional) true: A4 horizontal, para hojas con muchas columnas
//   cuerpos      (opcional) tamaño de letra de alguna columna, por id (ej. calor: 8.5)
//   anchos       (opcional) ancho en puntos de alguna columna, por id (codigo, colorante, clase, solub, luz, calor, naoh, hcl, usos)
//   titulos      (opcional) título de cada grupo por subcategoría
//   borrador     (opcional) true: no aparece en /listas, pero la URL funciona
//   intro        texto corto debajo del título
//   notas        renglones del pie
//
// Los datos técnicos que no están en productos-data.js (C.I. y aplicaciones
// de los pigmentos en polvo) van en datos-tecnicos.js, por SKU.

const HOJAS = [
  {
    id: "dispersiones",
    nombre: "Dispersiones pigmentarias",
    descripcion: "Pastas concentradas base acuosa y vaselina: Colour Index, concentración y bases disponibles.",
    categorias: ["dispersiones"],
    columnas: ["ci", "pigmento", "conc", "luz", "bases"],
    titulos: { "Dispersión": "Dispersiones pigmentarias", Fluorescente: "Dispersiones fluorescentes" },
    intro: "Pastas pigmentarias concentradas, mezclables entre sí en cualquier proporción. Base acuosa para látex, acrílicos, témperas, barnices al agua, tizas, jabones y cemento; base vaselina para plastilinas y crayones. Consultá por base poliol y DOP.",
    notas: [
      "Conc.: porcentaje de pigmento en la pasta. Luz: solidez a la luz en escala de lana azul (1 a 8, 8 es la máxima), valor orientativo de la ficha técnica. Las fluorescentes no llevan Colour Index. Fichas en quimicacolor.com.ar/productos; muestras y precios a pedido.",
    ],
  },
  {
    id: "pigmentos",
    nombre: "Pigmentos en polvo",
    descripcion: "Orgánicos, inorgánicos, perlados, fluorescentes y fosforescentes: Colour Index y aplicaciones.",
    categorias: ["pigmentos"],
    columnas: ["ci", "luz", "calor", "aplicaciones"],
    titulos: { "Orgánico": "Orgánicos", "Inorgánico": "Inorgánicos", Fosforescente: "Fosforescentes", Perlado: "Perlados", Fluorescente: "Fluorescentes" },
    borrador: true,
    intro: "Pigmentos en polvo para pinturas, tintas, plásticos, caucho, construcción y textil. El punto lleno indica uso habitual; el vacío, uso posible con reservas.",
    notas: [
      "Luz: solidez a la luz en escala de lana azul (1 a 8, 8 es la máxima). Calor: temperatura máxima de proceso. Valores orientativos de las fichas técnicas; no son especificación de lote.",
      "Los perlados, fluorescentes y fosforescentes no tienen Colour Index: son pigmentos de efecto.",
      "Ficha técnica de cada producto en quimicacolor.com.ar/productos. Muestras y lista de precios a pedido.",
    ],
  },
  {
    id: "colorantes",
    nombre: "Colorantes",
    descripcion: "Ácidos, básicos, reactivos, directos y a la grasa: Colour Index, solidez a la luz y usos principales.",
    categorias: ["colorantes"],
    columnas: ["colorante", "clase", "solub", "luz", "calor", "naoh", "hcl", "usos"],
    apaisada: true,
    anchos: { codigo: 90, colorante: 118, clase: 62, solub: 42, luz: 34, calor: 48, naoh: 40, hcl: 36, usos: 170 },
    cuerpos: { calor: 8.5 },
    titulos: { "Ácidos": "Colorantes ácidos", Reactivos: "Colorantes reactivos", "Básicos": "Colorantes básicos", "A la Grasa": "Colorantes a la grasa (solubles en solventes)", Directos: "Colorantes directos", Otros: "Líquidos listos para dosificar" },
    borrador: true,
    intro: "Colorantes en polvo solubles en agua (ácidos, básicos, reactivos y directos) y a la grasa (solubles en solventes, aceites y ceras), más la línea de líquidos listos para dosificar. Alta concentración: en productos de limpieza, 100 g rinden unos 2.000 litros según el tono.",
    notas: [
      "Colour Index: nombre genérico del colorante y su número de constitución (C.I. N°). Clase: familia química. Solub.: solubilidad en agua fría, en g/L; los colorantes a la grasa no se disuelven en agua sino en solventes, grasas y aceites. Luz: solidez a la luz (1 a 8, 8 es la máxima). Calor: estabilidad térmica.",
      "NaOH 5% y HCl 5%: comportamiento en medio alcalino y ácido. Punto lleno: sin cambio de color. Punto vacío: cambia de color (vira). \"insol.\": no se disuelve en ese medio. Usos: los principales; consultá por otros. Valores orientativos de las fichas técnicas; no son especificación de lote.",
      "Ficha técnica de cada producto en quimicacolor.com.ar/productos. Muestras y lista de precios a pedido.",
    ],
  },
];

module.exports = { HOJAS, hojaPorId: (id) => HOJAS.find((h) => h.id === id) || null };
