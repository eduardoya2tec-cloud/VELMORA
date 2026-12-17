import {
  plantilla,
  agregarOpciones,
  opcionesUnicas,
  conectarFiltros,
  avisoCarga,
} from "../componentes/dom.js";
import { fechaEditorial, filtrarEditorial } from "../componentes/editorial.js";
import { hoy as fechaHoy } from "../modelo/validaciones.js";
import { nombreDivision, textoEn, imagenEn } from "../componentes/catalogo.js";


const VIDEO_PASARELA = `
      <div class="video-pasarela-texto">
        <p class="sobrelinea">Selección de pasarela</p>
        <h2>Desfiles de alta costura</h2>
        <p>Una mirada a las tendencias de la moda. Video de referencia: desfile primavera-verano 2025 de Louis Vuitton.</p>
      <p><a href="https://www.youtube.com/watch?v=nOKfWn54-ZU" target="_blank" rel="noopener noreferrer">Ver en YouTube</a></p>
      </div>
      <div class="video-pasarela-marco">
        <iframe
          src="https://www.youtube.com/embed/nOKfWn54-ZU?rel=0"
          title="Video de pasarela"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen></iframe>
      </div>`;






export class VistaEditorial {
  constructor(estado, { tipo, titulo, descripcion, vista, video = false }) {
    this.estado = estado;
    this.tipo = tipo;
    this.titulo = titulo;
    this.descripcion = descripcion;
    this.vista = vista;
    this.video = video;
    this.filtros = {};
  }
  render(contexto = {}) {
    if (!contexto.conservar) this.filtros = {};
    const nodo = plantilla("plantilla-editorial");
    textoEn(nodo, "[data-titulo]", this.titulo);
    textoEn(nodo, "[data-ruta]", this.titulo);
    textoEn(nodo, "[data-introduccion]", this.descripcion);
    if (this.video) {
      const video = document.createElement("section");
      video.className = "video-pasarela";
      video.innerHTML = VIDEO_PASARELA;
      nodo.querySelector(".vista-intro").insertAdjacentElement("afterend", video);
    }
    const registros = this.estado.casaDeModas.listar(this.tipo);
    const colecciones = this.estado.casaDeModas.listar("colecciones");
    const evento = this.tipo === "eventos";
    const form = nodo.querySelector("form");
    const campos = evento ? ["anio", "division", "estado"] : ["categoria"];
    const opciones = {
      categoria: opcionesUnicas(registros, "categoria").sort(),
      anio: [...new Set(registros.map((r) => r.fecha?.slice(0, 4)))]
        .filter(Boolean)
        .sort()
        .reverse(),
      division: ["Gala", "Novia", "XV"],
      estado: ["Próximo", "Realizado"],
    };
    for (const campo of Object.keys(opciones)) {
      const control = form.elements[campo];
      const visible = campos.includes(campo);
      control.closest("div").hidden = !visible;
      control.disabled = !visible || !this.estado.datosListos;
      if (!visible) continue;
      agregarOpciones(control, opciones[campo], (valor) =>
        campo === "division" ? nombreDivision(valor) : valor,
      );
      control.value = this.filtros[campo] || "";
      if (control.value !== (this.filtros[campo] || ""))
        this.filtros[campo] = "";
    }
    form.elements.busqueda.value = this.filtros.busqueda || "";
    form.elements.busqueda.placeholder = evento
      ? "Título o lugar"
      : this.tipo === "articulos"
        ? "Título o resumen"
        : "Título de la técnica";
    const listado = nodo.querySelector("[data-listado]");
    const resultados = nodo.querySelector("[data-resultados]");
    const mensajeVacio = nodo.querySelector("[data-mensaje-vacio]");
    const calendario = nodo.querySelector("[data-calendario]");
    const vacio = nodo.querySelector("[data-vacio]");
    const restablecer = nodo.querySelector("[data-restablecer]");
    const hoy = fechaHoy();
    const botonDetalle = (boton, r) => {
      boton.dataset.vista = this.vista + "-detalle";
      boton.dataset.id = r.id;
      boton.setAttribute(
        "aria-label",
        `${boton.textContent.trim()}: ${r.titulo}`,
      );
    };
    const tarjeta = (r) => {
      const t = plantilla("plantilla-tarjeta-editorial");
      imagenEn(t, "[data-imagen]", r.imagen, `Imagen de ${r.titulo}`);
      textoEn(t, "[data-nombre]", r.titulo);
      textoEn(t, "[data-etiqueta]", evento ? r.estado(hoy) : r.categoria);
      textoEn(
        t,
        "[data-meta]",
        evento
          ? `${fechaEditorial(r.fecha)} · ${colecciones.find((c) => c.id === r.coleccionId)?.nombre || ""}`
          : this.tipo === "articulos"
            ? `${fechaEditorial(r.fecha)} · ${r.autor}`
            : `${r.etapas.length} etapas`,
      );
      textoEn(
        t,
        "[data-resumen]",
        evento ? r.lugar : r.resumen || r.descripcion,
      );
      const boton = t.querySelector("button");
      boton.textContent = evento
        ? "Ver evento"
        : this.tipo === "articulos"
          ? "Leer artículo"
          : "Ver técnica";
      botonDetalle(boton, r);
      return t;
    };
    const actualizar = () => {
      const visibles = filtrarEditorial(
        this.tipo,
        registros,
        this.filtros,
        colecciones,
        hoy,
      );
      listado.replaceChildren(...visibles.map(tarjeta));
      resultados.textContent = this.estado.datosListos
        ? `${visibles.length} de ${registros.length} registros`
        : "";
      vacio.hidden = visibles.length > 0;
      restablecer.hidden = !registros.length || !this.estado.datosListos;
      mensajeVacio.textContent = !this.estado.datosListos
        ? avisoCarga(this.estado, "Cargando contenido…")
        : registros.length
          ? "No encontramos resultados con esos filtros."
          : "Todavía no hay registros publicados.";
      calendario.hidden = !evento || !visibles.length;
      if (evento) {
        const filas = visibles.map((r) => {
          const fila = plantilla("plantilla-fila-calendario");
          fila.querySelector("time").dateTime = r.fecha;
          textoEn(fila, "time", fechaEditorial(r.fecha));
          textoEn(fila, "strong", r.titulo);
          textoEn(fila, "p", `${r.lugar} · ${r.estado(hoy)}`);
          botonDetalle(fila.querySelector("button"), r);
          return fila;
        });
        calendario.querySelector("ol").replaceChildren(...filas);
      }
    };
    conectarFiltros(this, form, restablecer, () => ({}), actualizar);
    return nodo;
  }
}
