import { Entidad } from "./Entidad.js";
import {
  id,
  fecha,
  fechaHora,
  opcion,
  DIVISIONES,
  referencia,
  texto,
  copia,
  exigir,
} from "./validaciones.js";

export const SERVICIOS = ["Asesoría", "Consulta de diseño", "Toma de medidas", "Prueba", "Presentación privada"];
export const HORAS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const ESTADOS = ["Pendiente", "Confirmada", "Cancelada", "Realizada"];


const TRANSICIONES = {
  Pendiente: ["Confirmada", "Cancelada"],
  Confirmada: ["Realizada", "Cancelada"],
};


export class Cita extends Entidad {
  validar(d) {
    const dia = fecha(d.fecha);
    const hora = opcion(d.hora, HORAS, "Hora");
    exigir(fechaHora(dia, hora).getDay() !== 0, "No hay atención los domingos.");
    const estado = opcion(d.estado ?? "Pendiente", ESTADOS, "Estado");
    const datos = {
      id: id(d.id),
      clienteId: id(d.clienteId),
      servicio: opcion(d.servicio, SERVICIOS, "Servicio"),
      fecha: dia,
      hora,
      division: opcion(d.division, DIVISIONES, "División"),
      prendaId: referencia(d.prendaId),
      cotizacionId: referencia(d.cotizacionId),
      observaciones: texto(d.observaciones, "Observaciones", 500, true),
      estado,
      fechaRegistro: fecha(d.fechaRegistro),
      historial: copia(d.historial ?? []),
    };
    
    exigir(Array.isArray(datos.historial), "Historial inválido.");
    let previo = "Pendiente";
    for (const evento of datos.historial) {
      exigir(
        evento &&
          evento.anterior === previo &&
          typeof evento.fecha === "string" &&
          Number.isFinite(Date.parse(evento.fecha)),
        "Historial de cita inválido.",
      );
      exigir(TRANSICIONES[previo]?.includes(evento.estado), "Transición inválida en historial de cita.");
      previo = evento.estado;
    }
    exigir(previo === estado, "Estado de cita no coincide con su historial.");
    return datos;
  }

  
  get activa() {
    return ["Pendiente", "Confirmada"].includes(this.estado);
  }

  get inicio() {
    return fechaHora(this.fecha, this.hora);
  }

  validarNueva(ahora = new Date()) {
    exigir(
      this.estado === "Pendiente" && this.inicio > ahora,
      "La cita debe iniciar en un horario futuro y estar pendiente.",
    );
  }

  
  cambiarEstado(nuevo, ahora = new Date()) {
    const anterior = this.estado;
    const valido =
      (nuevo === "Cancelada" && this.activa) ||
      (nuevo === "Confirmada" && anterior === "Pendiente" && this.inicio > ahora) ||
      (nuevo === "Realizada" && anterior === "Confirmada" && this.inicio <= ahora);
    exigir(valido, "Transición de cita no permitida.");
    this.modificar({
      estado: nuevo,
      historial: [...this.historial, { anterior, estado: nuevo, fecha: ahora.toISOString() }],
    });
  }
}
