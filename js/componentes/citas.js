import { HORAS } from "../modelo/Cita.js";
import { Cliente } from "../modelo/Cliente.js";
import { divisionDeTipo } from "../modelo/Configuracion.js";
import {
  fecha,
  fechaHora,
  hoy,
  exigir,
  nuevoId,
} from "../modelo/validaciones.js";



export const divisionCotizacion = (cotizacion) => divisionDeTipo(cotizacion.configuracion.tipo);



export function horariosCita(casa, dia, ahora = new Date()) {
  if (!dia) return [];
  fecha(dia);
  if (dia < hoy(ahora) || fechaHora(dia, "10:00").getDay() === 0) return [];
  const ocupadas = new Set(
    casa
      .listar("citas")
      .filter((c) => c.activa && c.fecha === dia)
      .map((c) => c.hora),
  );
  return HORAS.map((hora) => {
    const motivo =
      fechaHora(dia, hora) <= ahora ? "Horario pasado" : ocupadas.has(hora) ? "Ocupado" : "Disponible";
    return { hora, disponible: motivo === "Disponible", motivo };
  });
}


export function clienteDeSolicitud(casa, datos) {
  const contacto = new Cliente({ ...datos, id: "VALIDACION" });
  const existente = casa
    .listar("clientes")
    .find((c) => c.correo === contacto.correo);
  const diferente =
    existente &&
    (existente.nombre !== contacto.nombre ||
      existente.telefono !== contacto.telefono);
  return { contacto, existente, diferente };
}


export function registrarSolicitud(
  casa,
  datos,
  ahora = new Date(),
  generarId = nuevoId,
) {
  const { contacto, existente } = clienteDeSolicitud(casa, datos);
  const clienteId = existente?.id || generarId("CLI");
  if (datos.prendaId)
    exigir(
      casa.buscar("prendas", datos.prendaId)?.activo,
      "El diseño ya no está disponible.",
    );
  if (datos.cotizacionId)
    exigir(
      casa.buscar("cotizaciones", datos.cotizacionId)?.clienteId === clienteId,
      "La cotización no pertenece al cliente de la cita.",
    );
  exigir(
    horariosCita(casa, datos.fecha, ahora).some(
      (h) => h.hora === datos.hora && h.disponible,
    ),
    "Selecciona un horario futuro disponible de lunes a sábado.",
  );
  if (!existente)
    casa.registrar("clientes", { ...contacto.toJSON(), id: clienteId });
  return casa.registrar(
    "citas",
    {
      id: generarId("CITA"),
      clienteId,
      servicio: datos.servicio,
      fecha: datos.fecha,
      hora: datos.hora,
      division: datos.division,
      prendaId: datos.prendaId || null,
      cotizacionId: datos.cotizacionId || null,
      observaciones: datos.observaciones,
      estado: "Pendiente",
      fechaRegistro: hoy(ahora),
      historial: [],
    },
    ahora,
  );
}
