import { Entidad } from "./Entidad.js";
import { id, fecha, hoy, numero, copia, exigir } from "./validaciones.js";

export const ETAPAS = [
  "Consulta",
  "Aprobación",
  "Medidas",
  "Confección",
  "Primera prueba",
  "Acabados",
  "Prueba final",
  "Entrega",
];


export class Encargo extends Entidad {
  validar(d) {
    const completadas = numero(d.completadas ?? 0, "Etapas completadas", 0, ETAPAS.length);
    exigir(Number.isInteger(completadas), "Etapas completadas debe ser entero.");
    const historial = copia(d.historial ?? []);
    exigir(
      Array.isArray(historial) &&
        historial.length === completadas &&
        historial.every(
          (e, i) => e.etapa === ETAPAS[i] && typeof e.fecha === "string" && Number.isFinite(Date.parse(e.fecha)),
        ),
      "Historial de encargo inválido.",
    );
    return {
      id: id(d.id),
      clienteId: id(d.clienteId),
      cotizacionId: id(d.cotizacionId),
      fechaEstimada: fecha(d.fechaEstimada),
      completadas,
      historial,
    };
  }

  get progreso() {
    return (this.completadas / ETAPAS.length) * 100;
  }

  
  get estado() {
    return ETAPAS[this.completadas] ?? "Entregado";
  }

  validarNuevo(ahora = new Date()) {
    exigir(
      this.completadas === 0 && this.fechaEstimada >= hoy(ahora),
      "El encargo nuevo debe iniciar en consulta y tener fecha estimada válida.",
    );
  }

  
  avanzar(etapa, ahora = new Date()) {
    exigir(
      this.completadas < ETAPAS.length && etapa === ETAPAS[this.completadas],
      "Solo puede completarse la siguiente etapa.",
    );
    this.modificar({
      completadas: this.completadas + 1,
      historial: [...this.historial, { etapa, fecha: ahora.toISOString() }],
    });
  }
}
