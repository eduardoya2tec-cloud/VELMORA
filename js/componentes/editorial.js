import { hoy as fechaHoy } from "../modelo/validaciones.js";
import { normalizar, catalogoActivo } from "./catalogo.js";




export function fechaEditorial(fecha) {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
}


const textoBuscable = {
  articulos: (r) => `${r.titulo} ${r.resumen}`,
  eventos: (r) => `${r.titulo} ${r.lugar}`,
  tecnicas: (r) => r.titulo,
};

export function filtrarEditorial(tipo, registros, filtros = {}, colecciones = [], hoy = fechaHoy()) {
  const buscar = normalizar(filtros.busqueda || "");
  const resultado = registros.filter((r) => {
    const coleccion = colecciones.find((c) => c.id === r.coleccionId);
    return (
      normalizar(textoBuscable[tipo](r)).includes(buscar) &&
      (!filtros.categoria || r.categoria === filtros.categoria) &&
      (!filtros.anio || r.fecha?.slice(0, 4) === String(filtros.anio)) &&
      (!filtros.division || coleccion?.division === filtros.division) &&
      (!filtros.estado || (tipo === "eventos" && r.estado(hoy) === filtros.estado))
    );
  });
  
  const titulo = (a, b) => a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" });
  const orden = {
    eventos: (a, b) => a.fecha.localeCompare(b.fecha) || titulo(a, b),
    articulos: (a, b) => b.fecha.localeCompare(a.fecha) || titulo(a, b),
    tecnicas: titulo,
  };
  return resultado.sort(orden[tipo]);
}


export function prendasEditorial(casa, registro) {
  const { prendas } = catalogoActivo(casa);
  return registro.prendaIds.map((id) => prendas.find((p) => p.id === id)).filter(Boolean);
}


export function fuenteSegura(valor) {
  try {
    const url = new URL(valor);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}
