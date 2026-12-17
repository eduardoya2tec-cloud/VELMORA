import { copia } from "./validaciones.js";











export class Entidad {
  #datos;

  constructor(datos) {
    this.#datos = this.validar(datos);
    for (const campo of Object.keys(this.#datos)) {
      Object.defineProperty(this, campo, {
        get: () => {
          const valor = this.#datos[campo];
          return typeof valor === "object" ? copia(valor) : valor;
        },
      });
    }
  }

  
  validar(d) {
    return d;
  }

  
  modificar(cambios) {
    this.#datos = this.validar({ ...this.#datos, ...cambios, id: this.#datos.id });
  }

  toJSON() {
    return copia(this.#datos);
  }
}
