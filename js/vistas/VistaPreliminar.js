import { plantilla, botonVista } from "../componentes/dom.js";


export class VistaPreliminar {
  constructor({
    titulo,
    grupo,
    descripcion,
    subtitulo,
    detalle,
    acciones = [],
  }) {
    this.titulo = titulo;
    this.grupo = grupo;
    this.descripcion = descripcion;
    this.subtitulo = subtitulo;
    this.detalle = detalle;
    this.acciones = acciones;
  }

  render() {
    const contenido = plantilla("plantilla-vista");
    const campos = {
      ruta: this.titulo,
      grupo: this.grupo,
      titulo: this.titulo,
      descripcion: this.descripcion,
      subtitulo: this.subtitulo,
      detalle: this.detalle,
    };
    for (const [nombre, valor] of Object.entries(campos)) {
      contenido.querySelector(`[data-campo="${nombre}"]`).textContent = valor;
    }
    const acciones = contenido.querySelector('[data-campo="acciones"]');
    for (const accion of this.acciones) {
      const contexto = accion.seccion ? { seccion: accion.seccion } : {};
      const boton = botonVista(accion.texto, accion.vista, contexto);
      acciones.append(boton);
    }
    return contenido;
  }
}
