import { Entidad } from "./Entidad.js";
import { id, texto, correo } from "./validaciones.js";


export class Cliente extends Entidad {
  validar(d) {
    return {
      id: id(d.id),
      nombre: texto(d.nombre, "Nombre"),
      correo: correo(d.correo),
      telefono: texto(d.telefono, "Teléfono", 30, true),
      pais: texto(d.pais, "País", 100, true),
    };
  }
}
