import { plantilla } from "../componentes/dom.js";
import { VistaPreliminar } from "./VistaPreliminar.js";



export class VistaDatos extends VistaPreliminar {
  constructor(estado, recargar) {
    super({
      titulo: "Gestión de datos",
      grupo: "Backstage · Gestión interna",
      descripcion:
        "Registros iniciales, almacenamiento local y respaldo de VELMORA.",
      subtitulo: "Almacenamiento",
      detalle: "",
      acciones: [{ texto: "Volver al resumen", vista: "administracion" }],
    });
    this.estado = estado;
    this.recargar = recargar;
    this.ocupado = false;
  }

  antesDeSalir() {
    return !this.ocupado;
  }

  render() {
    const contenido = super.render();
    const panel = contenido.querySelector(".vista-panel");
    panel.querySelector(".sobrelinea").textContent =
      "Datos de negocio · Versión 1";
    panel.querySelector('[data-campo="detalle"]').textContent =
      this.estado.estadoGuardado;
    const fragmentoDatos = plantilla("plantilla-datos");
    const datos = this.estado.casaDeModas.toJSON();
    for (const cantidad of fragmentoDatos.querySelectorAll(
      "[data-entidad-conteo]",
    )) {
      cantidad.textContent = this.estado.datosListos
        ? datos[cantidad.dataset.entidadConteo].length
        : "—";
    }
    for (const control of fragmentoDatos.querySelectorAll("button, input"))
      control.disabled = this.estado.cargando;
    fragmentoDatos.querySelector("[data-exportar]").disabled =
      !this.estado.datosListos || this.estado.cargando;
    panel.append(fragmentoDatos);
    return contenido;
  }

  mount(contenedor) {
    const panel = contenedor.querySelector(".gestion-datos");
    const mensaje = panel.querySelector("[data-mensaje]");
    const archivo = panel.querySelector("[data-archivo]");
    const controles = [...panel.querySelectorAll("button, input")];
    const bloquear = (valor) => {
      this.ocupado = valor;
      for (const control of controles) control.disabled = valor;
      if (!valor)
        panel.querySelector("[data-exportar]").disabled =
          !this.estado.datosListos || this.estado.cargando;
    };
    panel.querySelector("[data-exportar]").addEventListener("click", () => {
      try {
        const url = URL.createObjectURL(
          new Blob([this.estado.exportar()], { type: "application/json" }),
        );
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = "velmora-respaldo.json";
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        mensaje.textContent = "Respaldo preparado para descarga.";
      } catch (error) {
        mensaje.textContent = error.message;
      }
    });
    panel
      .querySelector("[data-importar]")
      .addEventListener("click", async () => {
        if (!archivo.files.length) {
          mensaje.textContent = "Selecciona un archivo JSON.";
          return;
        }
        const seleccionado = archivo.files[0];
        if (!confirm("¿Reemplazar los registros actuales por este respaldo?"))
          return;
        bloquear(true);
        try {
          if (seleccionado.size > 10 * 1024 * 1024)
            throw new Error("El respaldo supera 10 MB.");
          const texto = await seleccionado.text();
          if (!panel.isConnected) return;
          this.estado.importar(texto);
          bloquear(false);
          this.recargar();
        } catch (error) {
          mensaje.textContent = "Importación rechazada: " + error.message;
        } finally {
          bloquear(false);
        }
      });
    panel
      .querySelector("[data-restablecer]")
      .addEventListener("click", async () => {
        if (
          !confirm(
            "¿Restablecer los datos guardados? Se perderán los cambios locales si la operación tiene éxito.",
          )
        )
          return;
        bloquear(true);
        try {
          await this.estado.restablecer();
          bloquear(false);
          this.recargar();
        } catch (error) {
          mensaje.textContent = "No se pudo restablecer: " + error.message;
        } finally {
          bloquear(false);
        }
      });
  }
}
