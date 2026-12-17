import { plantilla, elemento, conectarGaleria } from "../componentes/dom.js";
import { fechaEditorial, prendasEditorial, fuenteSegura } from "../componentes/editorial.js";
import { hoy } from "../modelo/validaciones.js";
import {
  textoEn,
  tarjetaPrenda,
  catalogoActivo,
  nombreDivision,
} from "../componentes/catalogo.js";


export class VistaEditorialDetalle {
  constructor(estado, tipo, titulo, vista) {
    this.estado = estado;
    this.tipo = tipo;
    this.titulo = titulo;
    this.vista = vista;
  }
  render(contexto = {}) {
    const nodo = plantilla("plantilla-editorial-detalle");
    textoEn(nodo, "[data-ruta]", this.titulo + " / Detalle");
    const volver = nodo.querySelector("[data-volver]");
    volver.dataset.vista = this.vista;
    volver.textContent = "← Volver a " + this.titulo.toLowerCase();
    const casa = this.estado.casaDeModas;
    const r = casa.buscar(this.tipo, contexto.id);
    if (!r) {
      nodo.querySelector("[data-detalle]").hidden = true;
      nodo.querySelector("[data-relacionados]").hidden = true;
      nodo.querySelector("[data-vacio]").hidden = false;
      return nodo;
    }
    const evento = this.tipo === "eventos";
    const articulo = this.tipo === "articulos";
    const coleccion = evento ? casa.buscar("colecciones", r.coleccionId) : null;
    textoEn(
      nodo,
      "[data-etiqueta]",
      evento ? r.estado(hoy()) : r.categoria,
    );
    textoEn(nodo, "[data-nombre]", r.titulo);
    textoEn(
      nodo,
      "[data-meta]",
      evento
        ? `${fechaEditorial(r.fecha)} · ${r.lugar}`
        : articulo
          ? `${r.autor} · ${fechaEditorial(r.fecha)}`
          : "Proceso artesanal · VELMORA",
    );
    textoEn(nodo, "[data-descripcion]", articulo ? r.resumen : r.descripcion);
    if (evento)
      textoEn(
        nodo,
        "[data-coleccion-editorial]",
        `${coleccion.nombre} · ${nombreDivision(coleccion.division)}`,
      );
    if (articulo) {
      const cuerpo = nodo.querySelector("[data-cuerpo]");
      for (const parrafo of r.cuerpo.split(/\n+/).filter(Boolean)) {
        cuerpo.append(elemento("p", parrafo));
      }
      const fuente = fuenteSegura(r.fuente);
      const enlace = nodo.querySelector("[data-fuente]");
      if (fuente) {
        enlace.href = fuente;
        enlace.hidden = false;
      } else if (r.fuente) {
        textoEn(
          nodo,
          "[data-nota-fuente]",
          "Fuente no disponible: enlace inválido.",
        );
      }
    }
    if (this.tipo === "tecnicas") {
      nodo.querySelector("[data-proceso]").hidden = false;
      for (const etapa of r.etapas) {
        nodo.querySelector("[data-etapas]").append(elemento("li", etapa));
      }
    }
    nodo.querySelector("[data-galeria-controles]").hidden = !evento;
    conectarGaleria(
      nodo,
      evento ? r.imagenes : [r.imagen],
      r.titulo,
      "[data-imagen]",
      "imagen",
    );
    const relacionadas = prendasEditorial(casa, r);
    const { colecciones } = catalogoActivo(casa);
    for (const prenda of relacionadas) {
      const tarjeta = tarjetaPrenda(
        prenda,
        colecciones.find((c) => c.id === prenda.coleccionId),
        this.vista + "-detalle",
        this.estado,
      );
      tarjeta.querySelector(
        'button[data-vista="prenda-detalle"]',
      ).dataset.editorialId = r.id;
      nodo.querySelector("[data-listado]").append(tarjeta);
    }
    textoEn(
      nodo,
      "[data-estado-relacionados]",
      relacionadas.length
        ? `${relacionadas.length} diseños activos`
        : "No hay diseños activos relacionados en este momento.",
    );
    return nodo;
  }
}
