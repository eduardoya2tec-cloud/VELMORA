import { Entidad } from "./Entidad.js";
import { id, texto, imagen, lista } from "./validaciones.js";


export class Tecnica extends Entidad {
  validar(d) {
    return {
      id: id(d.id),
      titulo: texto(d.titulo, "Título"),
      categoria: texto(d.categoria, "Categoría"),
      descripcion: texto(d.descripcion, "Descripción", 1500),
      imagen: imagen(d.imagen),
      etapas: lista(d.etapas, "Etapas", 1),
      prendaIds: lista(d.prendaIds, "Prendas", 1),
    };
  }
}
