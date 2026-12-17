import { Entidad } from "./Entidad.js";
import { id, texto, opcion, DIVISIONES, numero, imagen, booleano, exigir } from "./validaciones.js";


export class Coleccion extends Entidad {
  validar(d) {
    exigir(Number.isInteger(d.anio), "El año debe ser entero.");
    return {
      id: id(d.id),
      nombre: texto(d.nombre, "Nombre"),
      division: opcion(d.division, DIVISIONES, "División"),
      temporada: texto(d.temporada, "Temporada"),
      anio: numero(d.anio, "Año", 1900, 2100),
      inspiracion: texto(d.inspiracion, "Inspiración", 1500),
      descripcion: texto(d.descripcion, "Descripción", 1500),
      imagen: imagen(d.imagen),
      activo: booleano(d.activo, "Activo"),
    };
  }
}
