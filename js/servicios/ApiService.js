const MENSAJE_TIEMPO = "Tiempo de espera agotado (15 segundos).";
const MENSAJE_CANCELADA = "Solicitud cancelada.";






export class ApiService {
  constructor({ fetcher = globalThis.fetch.bind(globalThis), storage, timeout = 15000 } = {}) {
    this.fetcher = fetcher;
    this.storage = storage;
    this.timeout = timeout;
  }

  async json(url, signal) {
    if (signal?.aborted) throw new Error(MENSAJE_CANCELADA);
    
    const controller = new AbortController();
    const cancelar = () => controller.abort();
    signal?.addEventListener("abort", cancelar, { once: true });
    let agotado = false;
    const timer = setTimeout(() => {
      agotado = true;
      controller.abort();
    }, this.timeout);

    
    const limite = new Promise((_, rechazar) =>
      controller.signal.addEventListener("abort", () => rechazar(new Error()), { once: true }),
    );
    const solicitud = async () => {
      const respuesta = await this.fetcher(url, { signal: controller.signal, cache: "no-store" });
      if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}.`);
      try {
        return await respuesta.json();
      } catch {
        throw new Error("Respuesta JSON inválida.");
      }
    };

    try {
      return await Promise.race([solicitud(), limite]);
    } catch (error) {
      if (agotado) throw new Error(MENSAJE_TIEMPO);
      if (signal?.aborted) throw new Error(MENSAJE_CANCELADA);
      if (error instanceof TypeError) throw new Error("No se pudo conectar al servicio (red o CORS).");
      throw error;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancelar);
    }
  }

  get #almacen() {
    return this.storage ?? globalThis.localStorage;
  }

  leer(clave) {
    try {
      return JSON.parse(this.#almacen.getItem(clave));
    } catch {
      return null;
    }
  }

  guardar(clave, datos) {
    try {
      this.#almacen.setItem(clave, JSON.stringify(datos));
      return true;
    } catch {
      return false;
    }
  }
}
