import { Entidad } from "./Entidad.js";
import { id, texto, imagen, lista, fecha, imagenes } from "./validaciones.js";


export class Evento extends Entidad {
  validar(d) {
    return {
      id: id(d.id),
      titulo: texto(d.titulo, "Título"),
      fecha: fecha(d.fecha),
      lugar: texto(d.lugar, "Lugar"),
      coleccionId: id(d.coleccionId),
      descripcion: texto(d.descripcion, "Descripción", 1500),
      imagen: imagen(d.imagen),
      imagenes: imagenes(d.imagenes ?? [d.imagen]),
      prendaIds: lista(d.prendaIds, "Prendas", 1),
    };
  }

  
  estado(hoy) {
    return this.fecha >= fecha(hoy) ? "Próximo" : "Realizado";
  }
}
