import { Entidad } from "./Entidad.js";
import { id, texto, imagen, lista, fecha, exigir } from "./validaciones.js";


export class Articulo extends Entidad {
  validar(d) {
    exigir(
      !d.fuente || /^https?:\/\/[^\s]+$/i.test(d.fuente),
      "La fuente debe ser una URL HTTP o HTTPS.",
    );
    return {
      id: id(d.id),
      titulo: texto(d.titulo, "Título"),
      autor: texto(d.autor, "Autor"),
      fecha: fecha(d.fecha),
      categoria: texto(d.categoria, "Categoría"),
      resumen: texto(d.resumen, "Resumen", 1500),
      cuerpo: texto(d.cuerpo, "Cuerpo", 20000),
      imagen: imagen(d.imagen),
      fuente: texto(d.fuente, "Fuente", 500, true),
      prendaIds: lista(d.prendaIds ?? [], "Prendas"),
    };
  }
}
