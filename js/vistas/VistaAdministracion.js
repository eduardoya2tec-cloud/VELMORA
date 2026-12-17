import { VistaPreliminar } from "./VistaPreliminar.js";
import { plantilla } from "../componentes/dom.js";

export class VistaAdministracion extends VistaPreliminar {
  constructor(estado) {
    super({
      titulo: "Administración",
      grupo: "Backstage · Gestión interna",
      descripcion:
        "Área independiente de gestión. No existe autenticación real.",
      subtitulo: "Resumen de actividad",
      detalle: "Indicadores calculados desde los registros actuales.",
      acciones: [],
    });
    this.estado = estado;
  }
  render() {
    const contenido = super.render();
    contenido.querySelector(".vista-preliminar").classList.add("vista-admin");
    const panel = contenido.querySelector(".vista-panel");
    panel.querySelector(".sobrelinea").textContent = "Panel administrativo";
    panel.append(plantilla("plantilla-resumen-admin"));
    panel.querySelector("[data-guardado-admin]").textContent =
      this.estado.estadoGuardado;
    return contenido;
  }
}
