import { normalizar } from "./catalogo.js";


export const ENTIDADES_EDITABLES = [
  "prendas",
  "colecciones",
  "clientes",
  "tecnicas",
  "eventos",
  "articulos",
];
export const NOMBRES_ADMIN = {
  prendas: "Prendas",
  colecciones: "Colecciones",
  clientes: "Clientes",
  tecnicas: "Técnicas",
  eventos: "Eventos",
  articulos: "Artículos",
  citas: "Citas",
  cotizaciones: "Cotizaciones",
  encargos: "Encargos",
};
export const PREFIJOS_ADMIN = {
  prendas: "PRE",
  colecciones: "COL",
  clientes: "CLI",
  tecnicas: "TEC",
  eventos: "EVT",
  articulos: "ART",
  encargos: "ENC",
};
export function textoRegistro(registro) {
  return registro.nombre || registro.titulo || registro.id;
}

export function filtrarAdmin(
  registros,
  busqueda = "",
  filtro = "",
  fecha = "",
) {
  return registros.filter(
    (r) =>
      normalizar(
        Object.values(r)
          .filter((v) => typeof v === "string")
          .join(" "),
      ).includes(normalizar(busqueda.trim())) &&
      (!filtro ||
        r.division === filtro ||
        r.estado === filtro ||
        (typeof r.activo === "boolean" &&
          filtro === (r.activo ? "Activo" : "Inactivo"))) &&
      (!fecha || r.fecha === fecha),
  );
}
