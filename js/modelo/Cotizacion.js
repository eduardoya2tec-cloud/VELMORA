import { Entidad } from "./Entidad.js";
import { validarConversion } from "./conversion.js";
import { id, fecha, numero, exigir, hoy, texto, lista } from "./validaciones.js";
import { Configuracion, totalDesglose } from "./Configuracion.js";



export class Cotizacion extends Entidad {
  validar(d) {
    const configuracion = new Configuracion(d.configuracion).toJSON();
    const x = d.desglose;
    exigir(x && Array.isArray(x.extras), "Desglose inválido.");
    const extras = x.extras.map((e) => ({
      nombre: texto(e.nombre, "Extra"),
      importe: numero(e.importe, "Importe"),
    }));
    lista(extras.map((e) => e.nombre), "Extras"); 
    const desglose = {
      base: numero(x.base, "Base", 0.01),
      tejido: numero(x.tejido, "Tejido"),
      extras,
      confeccion: numero(x.confeccion, "Confección"),
    };
    const totalMXN = totalDesglose(desglose);
    exigir(totalMXN === d.totalMXN, "El total no coincide con el desglose.");
    return {
      id: id(d.id),
      clienteId: id(d.clienteId),
      fecha: fecha(d.fecha),
      configuracion,
      desglose: { ...desglose, totalMXN },
      totalMXN,
      conversion: validarConversion(d.conversion, totalMXN),
    };
  }

  
  static crear(idCotizacion, clienteId, configuracion, prenda = null, ahora = new Date(), conversion = null) {
    const desglose = configuracion.calcular(prenda);
    return new Cotizacion({
      id: idCotizacion,
      clienteId,
      fecha: hoy(ahora),
      configuracion: configuracion.toJSON(),
      desglose,
      totalMXN: desglose.totalMXN,
      conversion,
    });
  }

  
  duplicar(idNuevo) {
    return new Configuracion({ ...this.configuracion, id: idNuevo });
  }
}
