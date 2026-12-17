import { Entidad } from "./Entidad.js";
import {
  DIVISIONES,
  DISPONIBILIDADES,
  texto,
  id,
  opcion,
  precio,
  booleano,
  imagenes,
  lista,
} from "./validaciones.js";
import { extrasCompatibles } from "./Configuracion.js";



export class Prenda extends Entidad {
  validar(d) {
    const tipo = d.division === "Gala" && /traje/i.test(d.categoria) ? "Traje" : d.division;
    const extras = extrasCompatibles(tipo);
    return {
      id: id(d.id),
      codigo: texto(d.codigo, "Código").toUpperCase(),
      nombre: texto(d.nombre, "Nombre"),
      division: opcion(d.division, DIVISIONES, "División"),
      categoria: texto(d.categoria, "Categoría"),
      coleccionId: id(d.coleccionId),
      descripcion: texto(d.descripcion, "Descripción", 1500),
      inspiracion: texto(d.inspiracion, "Inspiración", 1500),
      material: texto(d.material, "Material"),
      color: texto(d.color, "Color"),
      silueta: texto(d.silueta, "Silueta"),
      precioBase: precio(d.precioBase),
      imagenes: imagenes(d.imagenes, 2),
      disponibilidad: opcion(d.disponibilidad, DISPONIBILIDADES, "Disponibilidad"),
      activo: booleano(d.activo, "Activo"),
      complementos: lista(d.complementos ?? [], "Complementos").map((x) =>
        opcion(x, extras, "Complemento"),
      ),
      incluidos: lista(d.incluidos ?? [], "Detalles incluidos").map((x) =>
        opcion(x, extras, "Detalle"),
      ),
    };
  }

  
  modificar(cambios) {
    super.modificar({ ...cambios, division: this.division });
  }

  descripcionEspecial() {
    return `${this.categoria} · ${this.silueta}`;
  }
}

export class PrendaGala extends Prenda {
  constructor(datos) {
    super({ ...datos, division: "Gala" });
  }
  descripcionEspecial() {
    return `Gala · ${this.categoria} · ${this.silueta}`;
  }
}


export class PrendaNovia extends Prenda {
  constructor(datos) {
    super({ ...datos, division: "Novia" });
  }
  validar(d) {
    return { ...super.validar(d), cola: texto(d.cola, "Cola"), escote: texto(d.escote, "Escote") };
  }
  descripcionEspecial() {
    return `Novia · Cola ${this.cola} · Escote ${this.escote}`;
  }
}


export class PrendaXV extends Prenda {
  constructor(datos) {
    super({ ...datos, division: "XV" });
  }
  validar(d) {
    return { ...super.validar(d), tematica: texto(d.tematica, "Temática") };
  }
  descripcionEspecial() {
    return `XV · ${this.tematica} · ${this.silueta}`;
  }
}


const CLASES = { Gala: PrendaGala, Novia: PrendaNovia, XV: PrendaXV };
export function crearPrenda(datos) {
  if (!Object.hasOwn(CLASES, datos.division)) throw new Error("División de prenda inválida.");
  return new CLASES[datos.division](datos);
}
