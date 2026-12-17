import { PaisesService } from "../servicios/PaisesService.js";


export class CatalogoPaises {
  constructor(input, contenedor, service = new PaisesService()) {
    this.service = service;
    this.version = 0;
    this.lista = document.createElement("datalist");
    this.lista.id = input.id + "-paises";
    input.setAttribute("list", this.lista.id);
    this.boton = document.createElement("button");
    this.boton.type = "button";
    this.boton.className = "boton-secundario";
    this.boton.textContent = "Consultar catálogo de países";
    this.estado = document.createElement("p");
    this.estado.className = "nota-prototipo";
    this.estado.setAttribute("role", "status");
    contenedor.append(this.lista, this.boton, this.estado);
    this.mostrar(service.respaldo(), true);
    this.boton.addEventListener("click", () => this.cargar());
  }
  mostrar(datos, respaldo) {
    this.lista.replaceChildren(
      ...datos.nombres.map((nombre) => {
        const o = document.createElement("option");
        o.value = nombre;
        return o;
      }),
    );
    this.estado.textContent = `${respaldo ? "Respaldo: " : ""}${datos.fuente} · ${datos.nombres.length} opciones${datos.consulta ? " · Consulta: " + new Date(datos.consulta).toLocaleString("es-MX") : ""}. También puedes escribir un país manualmente.`;
  }
  async cargar() {
    
    this.destruir();
    const version = this.version;
    this.controller = new AbortController();
    this.boton.disabled = true;
    this.estado.textContent = "Cargando países…";
    try {
      const d = await this.service.obtenerPaises(this.controller.signal);
      if (version === this.version) {
        this.mostrar(d, false);
        this.boton.textContent = "Actualizar catálogo";
      }
    } catch (e) {
      if (version === this.version) {
        this.mostrar(this.service.respaldo(), true);
        this.estado.textContent = e.message + " " + this.estado.textContent;
        this.boton.textContent = "Reintentar catálogo";
      }
    } finally {
      if (version === this.version) {
        this.boton.disabled = false;
        this.controller = null;
      }
    }
  }
  destruir() {
    this.version++;
    this.controller?.abort();
    this.controller = null;
  }
}
