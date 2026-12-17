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
  filtrarColecciones,
  nombreDivision,
  tarjetaColeccion,
} from "../componentes/catalogo.js";

const filtrosIniciales = () => ({
  busqueda: "",
  division: "",
  temporada: "",
  anio: "",
  orden: "nombre",
});

export class VistaColecciones {
  constructor(estado) {
    this.titulo = "Colecciones";
    this.estado = estado;
    this.filtros = filtrosIniciales();
  }
  render(contexto = {}) {
    if (!contexto.conservar) this.filtros = filtrosIniciales();
    const nodo = plantilla("plantilla-colecciones");
    const form = nodo.querySelector("[data-filtros]");
    const { colecciones, prendas } = catalogoActivo(this.estado.casaDeModas);
    agregarOpciones(
      form.elements.division,
      opcionesUnicas(colecciones, "division"),
      nombreDivision,
    );
    agregarOpciones(
      form.elements.temporada,
      opcionesUnicas(colecciones, "temporada").sort(),
    );
    agregarOpciones(
      form.elements.anio,
      opcionesUnicas(colecciones, "anio").sort((a, b) => b - a),
    );
    restaurarFiltros(form, this.filtros);
    const listado = nodo.querySelector("[data-listado]");
    const resultados = nodo.querySelector("[data-resultados]");
    const vacio = nodo.querySelector("[data-vacio]");
    const mensaje = nodo.querySelector("[data-mensaje-vacio]");
    const restablecer = nodo.querySelector("[data-restablecer-filtros]");
    const actualizar = () => {
      const visibles = filtrarColecciones(colecciones, this.filtros);
      listado.replaceChildren(
        ...visibles.map((c) =>
          tarjetaColeccion(
            c,
            prendas.filter((p) => p.coleccionId === c.id).length,
          ),
        ),
      );
      resultados.textContent = this.estado.datosListos
        ? `${visibles.length} de ${colecciones.length} colecciones`
        : "";
      vacio.hidden = visibles.length > 0;
      restablecer.hidden = !this.estado.datosListos || !colecciones.length;
      mensaje.textContent = !this.estado.datosListos
        ? avisoCarga(this.estado, "Cargando colecciones…")
        : colecciones.length
          ? "No encontramos colecciones con esos filtros."
          : "Aún no hay colecciones activas.";
    };
    conectarFiltros(this, form, restablecer, filtrosIniciales, actualizar);
    return nodo;
  }
}
