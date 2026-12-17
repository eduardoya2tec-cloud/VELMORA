import { MonedaService } from "../servicios/MonedaService.js";
import { crearConversion, textoConversion } from "../modelo/conversion.js";

export class ConversionMoneda {
  constructor(panel, alCambiar, service = new MonedaService()) {
    this.service = service;
    this.alCambiar = alCambiar;
    this.total = null;
    this.version = 0;
    this.select = panel.querySelector("[data-moneda]");
    this.boton = panel.querySelector("[data-convertir]");
    this.respaldo = panel.querySelector("[data-respaldo-moneda]");
    this.estado = panel.querySelector("[data-estado-moneda]");
    this.resultado = panel.querySelector("[data-resultado-moneda]");
    this.select.addEventListener("change", () => this.invalidar());
    this.boton.addEventListener("click", () => this.convertir());
    this.respaldo.addEventListener("click", () => {
      const tasa = this.service.respaldo(this.select.value);
      if (tasa && this.total !== null) this.mostrar(tasa, true);
    });
  }
  cancelar() {
    this.version++;
    this.controller?.abort();
    this.controller = null;
  }
  invalidar() {
    this.cancelar();
    this.alCambiar(null);
    this.resultado.textContent = "";
    this.estado.textContent = "Selecciona una moneda y pulsa Convertir.";
    this.boton.textContent = "Convertir";
    this.boton.disabled = this.total === null;
    this.respaldo.hidden = true;
  }
  actualizarTotal(total) {
    if (this.total !== total) {
      this.total = total;
      this.invalidar();
    }
  }
  mostrar(tasa, esRespaldo) {
    const c = crearConversion(tasa, this.total, esRespaldo);
    this.alCambiar(c);
    this.resultado.textContent = textoConversion(c);
    this.estado.textContent = esRespaldo
      ? "Conversión con respaldo; no es una tasa actual verificada."
      : "Conversión de referencia obtenida.";
    this.respaldo.hidden = true;
    this.boton.textContent = "Convertir";
  }
  async convertir() {
    if (this.total === null) return;
    this.invalidar();
    const version = this.version;
    this.controller = new AbortController();
    const moneda = this.select.value;
    this.boton.disabled = true;
    this.estado.textContent = "Cargando tasa…";
    try {
      const tasa = await this.service.obtenerTasa(
        moneda,
        this.controller.signal,
      );
      if (version === this.version) this.mostrar(tasa, false);
    } catch (e) {
      if (version === this.version) {
        this.estado.textContent = `${e.message} Conversión no disponible. Se conserva el total MXN.`;
        this.boton.textContent = "Reintentar";
        this.respaldo.hidden = !this.service.respaldo(moneda);
      }
    } finally {
      if (version === this.version) {
        this.boton.disabled = false;
        this.controller = null;
      }
    }
  }
  restaurar(c) {
    if (c && c.totalMXN === this.total) {
      this.select.value = c.moneda;
      this.mostrar(c, c.respaldo);
      this.estado.textContent =
        "Conversión conservada del borrador; consulta nuevamente para actualizar.";
    }
  }
  destruir() {
    this.cancelar();
  }
}
