import { ApiService } from "./ApiService.js";
import { MONEDAS, FUENTE_MONEDA, validarTasa } from "../modelo/conversion.js";
export class MonedaService extends ApiService {
  constructor(opciones = {}) {
    super(opciones);
    this.url = opciones.url ?? "https://api.frankfurter.dev/v2/rate";
  }
  clave(moneda) {
    return `velmora-api-moneda-v1-${moneda}`;
  }
  async obtenerTasa(moneda, signal) {
    if (!MONEDAS.includes(moneda)) throw new Error("Selecciona USD o EUR.");
    const d = await this.json(`${this.url}/MXN/${moneda}`, signal);
    const tasa = validarTasa(
      {
        base: d?.base,
        moneda: d?.quote,
        tasa: d?.rate,
        fecha: d?.date,
        consulta: new Date().toISOString(),
        fuente: FUENTE_MONEDA,
      },
      moneda,
    );
    if (signal?.aborted) throw new Error("Solicitud cancelada.");
    this.guardar(this.clave(moneda), tasa);
    return tasa;
  }
  respaldo(moneda) {
    try {
      return validarTasa(this.leer(this.clave(moneda)), moneda);
    } catch {
      return null;
    }
  }
}
