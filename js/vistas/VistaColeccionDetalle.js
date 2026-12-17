import { plantilla } from "../componentes/dom.js";
import {
  catalogoActivo,
  nombreDivision,
  tarjetaPrenda,
  textoEn,
  imagenEn,
} from "../componentes/catalogo.js";


export class VistaColeccionDetalle {
  constructor(estado) {
    this.estado = estado;
    this.titulo = "Colecciones";
  }
  render(contexto = {}) {
    const nodo = plantilla("plantilla-coleccion-detalle");
    const { colecciones, prendas } = catalogoActivo(this.estado.casaDeModas);
    const coleccion = colecciones.find((c) => c.id === contexto.id);
    const aviso = nodo.querySelector("[data-vacio]");
    if (!coleccion) {
      nodo.querySelector("[data-detalle]").hidden = true;
      nodo.querySelector("[data-seccion-prendas]").hidden = true;
      aviso.hidden = false;
      aviso.textContent = "Esta colección no está disponible.";
      return nodo;
    }
    imagenEn(
      nodo,
      "[data-imagen]",
      coleccion.imagen,
      "Diseño representativo de " + coleccion.nombre,
    );
    textoEn(nodo, "[data-division]", nombreDivision(coleccion.division));
    textoEn(nodo, "[data-nombre]", coleccion.nombre);
    textoEn(
      nodo,
      "[data-temporada]",
      `${coleccion.temporada} · ${coleccion.anio}`,
    );
    textoEn(nodo, "[data-descripcion]", coleccion.descripcion);
    textoEn(
      nodo,
      "[data-inspiracion]",
      "Inspiración: " + coleccion.inspiracion,
    );
    const asociadas = prendas.filter((p) => p.coleccionId === coleccion.id);
    textoEn(nodo, "[data-cantidad]", `${asociadas.length} diseños activos`);
    for (const p of asociadas)
      nodo
        .querySelector("[data-listado]")
        .append(tarjetaPrenda(p, coleccion, "coleccion-detalle", this.estado));
    if (!asociadas.length) {
      aviso.hidden = false;
      aviso.textContent = "Esta colección todavía no tiene diseños activos.";
    }
    return nodo;
  }
}
