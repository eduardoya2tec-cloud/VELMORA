import {
  plantilla,
  agregarOpciones,
  opcionesUnicas,
  restaurarFiltros,
  conectarFiltros,
  avisoCarga,
} from "../componentes/dom.js";
import {
  catalogoActivo,
  filtrarPrendas,
  rangoValido,
  tarjetaPrenda,
  textoEn,
} from "../componentes/catalogo.js";

const filtrosIniciales = () => ({
  busqueda: "",
  categoria: "",
  material: "",
  color: "",
  silueta: "",
  tematica: "",
  coleccionId: "",
  minimo: "",
  maximo: "",
  orden: "nombre",
});





export class VistaCatalogo {
  constructor(estado, opciones) {
    this.estado = estado;
    this.opciones = opciones;
    this.titulo = opciones.titulo;
    this.filtros = filtrosIniciales();
  }

  render(contexto = {}) {
    if (!contexto.conservar) this.filtros = filtrosIniciales();
    const { division, ruta, subtitulo, descripcion } = this.opciones;
    const nodo = plantilla("plantilla-catalogo-division");
    textoEn(nodo, "[data-ruta]", this.titulo);
    textoEn(nodo, "[data-titulo]", this.titulo);
    textoEn(nodo, "[data-subtitulo]", subtitulo);
    textoEn(nodo, "[data-introduccion]", descripcion);
    const form = nodo.querySelector("[data-filtros]");
    const catalogo = catalogoActivo(this.estado.casaDeModas);
    const prendas = catalogo.prendas.filter((p) => p.division === division);
    const colecciones = catalogo.colecciones.filter(
      (c) => c.division === division,
    );
    for (const campo of [
      "categoria",
      "material",
      "color",
      "silueta",
      "tematica",
    ]) {
      agregarOpciones(
        form.elements[campo],
        opcionesUnicas(prendas, campo).sort((a, b) => a.localeCompare(b, "es")),
      );
    }
    nodo.querySelector("[data-campo-tematica]").hidden = division !== "XV";
    agregarOpciones(
      form.elements.coleccionId,
      colecciones.map((c) => c.id),
      (id) => colecciones.find((c) => c.id === id).nombre,
    );
    restaurarFiltros(form, this.filtros);
    const listado = nodo.querySelector("[data-listado]");
    const resultados = nodo.querySelector("[data-resultados]");
    const vacio = nodo.querySelector("[data-vacio]");
    const error = nodo.querySelector("[data-error]");
    const restablecer = nodo.querySelector("[data-restablecer-filtros]");
    const actualizar = () => {
      const valido =
        rangoValido(this.filtros) &&
        form.elements.minimo.validity.valid &&
        form.elements.maximo.validity.valid;
      const visibles = valido ? filtrarPrendas(prendas, this.filtros) : [];
      error.hidden = valido;
      error.textContent = valido
        ? ""
        : "Introduce precios positivos o cero; el mínimo no puede superar al máximo.";
      listado.replaceChildren(
        ...visibles.map((p) =>
          tarjetaPrenda(
            p,
            colecciones.find((c) => c.id === p.coleccionId),
            ruta,
            this.estado,
          ),
        ),
      );
      resultados.textContent = this.estado.datosListos
        ? `${visibles.length} de ${prendas.length} diseños`
        : "";
      vacio.hidden = visibles.length > 0 || !valido;
      restablecer.hidden = !this.estado.datosListos || !prendas.length;
      textoEn(
        vacio,
        "[data-mensaje-vacio]",
        !this.estado.datosListos
          ? avisoCarga(this.estado, "Cargando diseños…")
          : prendas.length
            ? "No encontramos diseños con esos filtros."
            : "Aún no hay diseños activos en esta división.",
      );
    };
    conectarFiltros(this, form, restablecer, filtrosIniciales, actualizar);
    return nodo;
  }
}
