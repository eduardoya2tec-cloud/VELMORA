import {
  catalogoActivo,
  destacadosPorDivision,
  tarjetaPrenda,
} from "../componentes/catalogo.js";
import { avisoCarga } from "../componentes/dom.js";




export class VistaInicio {
  constructor(contenedor, estado) {
    this.titulo = "Inicio";
    this.estado = estado;
    this.plantilla = document.createDocumentFragment();
    for (const nodo of contenedor.childNodes)
      this.plantilla.append(nodo.cloneNode(true));
  }
  render() {
    const contenido = this.plantilla.cloneNode(true);
    const aviso = contenido.querySelector("[data-aviso-destacados]");
    if (!this.estado.datosListos) {
      aviso.textContent = avisoCarga(this.estado, "Cargando diseños destacados…");
      return contenido;
    }
    const { prendas, colecciones } = catalogoActivo(this.estado.casaDeModas);
    const destacados = destacadosPorDivision(prendas);
    for (const prenda of destacados) {
      contenido.querySelector("[data-destacados]").append(
        tarjetaPrenda(
          prenda,
          colecciones.find((c) => c.id === prenda.coleccionId),
          "inicio",
          this.estado,
        ),
      );
    }
    aviso.hidden = destacados.length > 0;
    aviso.textContent = "Aún no hay diseños activos para destacar.";
    return contenido;
  }
}
