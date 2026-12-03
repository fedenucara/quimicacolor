// Los rubros de las listas de precios: qué productos entran en cada una y
// cuáles van marcados como "para arrancar".
//
// Para agregar un rubro alcanza con sumar un objeto acá. Aparece solo en
// /listas y en /lista-precios/<id>.pdf.
//
//   categorias   qué categorías del catálogo entran (colorantes, dispersiones, pigmentos, aditivos)
//   subcategorias (opcional) si se quiere afinar dentro de una categoría
//   soloConPrecio (opcional) true: no entran los productos sin precio cargado ("Consultar")
//   escala       (opcional) false: sin descuento por cantidad; una sola columna de precio por kilo
//   minimo       (opcional) texto del pedido mínimo, va en las notas del pie
//   destacados   por SKU: { grupo, orden }. El grupo define el color de la
//                etiqueta y el cuadro "Para arrancar" de la primera hoja.
//   grupos       los grupos de destacados, en el orden en que se muestran.

const RUBROS = [
  {
    id: "general",
    nombre: "Lista general",
    descripcion: "Todos los productos: colorantes, dispersiones, pigmentos y aditivos.",
    categorias: ["colorantes", "dispersiones", "pigmentos", "aditivos"],
  },
  {
    id: "pintura-acrilica",
    nombre: "Pintura acrílica y artística",
    descripcion: "Dispersiones de pigmento y aditivos para fabricar pintura acrílica, látex y artística.",
    categorias: ["dispersiones", "aditivos"],
    soloConPrecio: true,
    escala: false,
    minimo: "4 kg por producto",
    intro: "Las dispersiones son pastas pigmentarias concentradas listas para entonar bases acrílicas, látex y pinturas artísticas. Se dosifican sobre la base ya formulada y se mezclan en frío.",
    grupos: [
      { id: "primario", nombre: "Colores primarios", detalle: "Con estos tres se arma toda la carta.", color: [0.85, 0.15, 0.12] },
      { id: "secundario", nombre: "Secundarios", detalle: "Más limpios y vivos que mezclando primarios.", color: [0.93, 0.5, 0.1] },
      { id: "base", nombre: "Blanco y negro", detalle: "Para claros, grises y oscuros.", color: [0.25, 0.25, 0.25] },
    ],
    destacados: {
      "DA-ROJ-01": { grupo: "primario", orden: 1 },    // Rojo F4R
      "DA-AZU-01": { grupo: "primario", orden: 2 },    // Azul B
      "DA-AMA-02": { grupo: "primario", orden: 3 },    // Amarillo DHG
      "DA-VER-01": { grupo: "secundario", orden: 1 },  // Verde G
      "DA-NAR-01": { grupo: "secundario", orden: 2 },  // Naranja 2G
      "DA-VIO-01": { grupo: "secundario", orden: 3 },  // Violeta RL
      "DA-BLA-01": { grupo: "base", orden: 1 },        // Blanco FL
      "DA-NEG-01": { grupo: "base", orden: 2 },        // Negro GF
    },
  },
];

module.exports = { RUBROS, rubroPorId: (id) => RUBROS.find((r) => r.id === id) || null };
