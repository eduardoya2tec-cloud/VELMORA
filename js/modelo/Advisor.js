import { exigir, DIVISIONES } from "./validaciones.js";


export const criteriosAdvisor = [
  { campo: "color", etiqueta: "Color", peso: 30 },
  { campo: "silueta", etiqueta: "Silueta", peso: 25 },
  { campo: "material", etiqueta: "Tejido", peso: 20 },
  { campo: "categoria", etiqueta: "Ocasión / categoría", peso: 15 },
  { campo: "tematica", etiqueta: "Temática XV", peso: 10 },
  { campo: "disponibilidad", etiqueta: "Disponibilidad", peso: 10 },
];

export function recomendar(casa, preferencias) {
  exigir(DIVISIONES.includes(preferencias.division), "Selecciona una división.");
  const presupuesto = Number(preferencias.presupuesto);
  exigir(
    String(preferencias.presupuesto ?? "").trim() !== "" && Number.isFinite(presupuesto) && presupuesto > 0,
    "Introduce un presupuesto mayor a cero.",
  );
  const coleccionesActivas = new Set(casa.listar("colecciones").filter((c) => c.activo).map((c) => c.id));
  const elegibles = casa
    .listar("prendas")
    .filter(
      (p) =>
        p.activo &&
        coleccionesActivas.has(p.coleccionId) &&
        p.division === preferencias.division &&
        p.precioBase <= presupuesto,
    );
  
  const criterios = criteriosAdvisor.filter(
    (c) => preferencias[c.campo] && (c.campo !== "tematica" || preferencias.division === "XV"),
  );
  const pesoTotal = criterios.reduce((s, c) => s + c.peso, 0);
  return elegibles
    .map((prenda) => {
      const detalle = criterios.map((c) => ({
        ...c,
        deseado: preferencias[c.campo],
        real: prenda[c.campo],
        coincide: prenda[c.campo] === preferencias[c.campo],
      }));
      const puntos = detalle.reduce((s, c) => s + (c.coincide ? c.peso : 0), 0);
      return {
        prenda,
        porcentaje: pesoTotal ? Math.round((puntos / pesoTotal) * 100) : 100,
        puntos,
        pesoTotal,
        detalle,
        margen: presupuesto - prenda.precioBase,
      };
    })
    .sort(
      (a, b) =>
        b.porcentaje - a.porcentaje ||
        b.puntos - a.puntos ||
        a.prenda.precioBase - b.prenda.precioBase ||
        a.prenda.nombre.localeCompare(b.prenda.nombre, "es") ||
        a.prenda.id.localeCompare(b.prenda.id),
    );
}
