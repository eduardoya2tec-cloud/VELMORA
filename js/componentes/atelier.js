import {
  BASES,
  TEJIDOS,
  COLORES,
  ESCOTES,
  Configuracion,
  extrasCompatibles,
  siluetas,
} from "../modelo/Configuracion.js";
import { nuevoId, exigir } from "../modelo/validaciones.js";




export { siluetas };
export const PASOS = ["Tipo de prenda", "Silueta", "Tejido", "Color", "Detalles", "Confección", "Resumen"];


export const complementos = (tipo, prenda) =>
  extrasCompatibles(tipo).filter(
    (e) => !prenda || prenda.complementos.includes(e) || prenda.incluidos.includes(e),
  );


export function tipoPrenda(prenda) {
  if (prenda.division !== "Gala") return prenda.division;
  if (/cóctel/i.test(prenda.categoria)) return "Cóctel";
  if (/traje/i.test(prenda.categoria)) return "Traje";
  return "Gala";
}


export function nuevoBorrador(prenda = null, id = nuevoId("CONF")) {
  const tipo = prenda ? tipoPrenda(prenda) : "Gala";
  const elegir = (valor, opciones, porDefecto) => (opciones.includes(valor) ? valor : porDefecto);
  return {
    id,
    prendaId: prenda?.id || null,
    tipo,
    silueta: elegir(prenda?.silueta, siluetas(tipo), siluetas(tipo)[0]),
    tejido: elegir(prenda?.material, Object.keys(TEJIDOS), "Satén"),
    color: elegir(prenda?.color, COLORES, "Negro"),
    escote: elegir(prenda?.escote, ESCOTES, "Corazón"),
    solapa: "Clásica",
    mangas: "Sin mangas",
    detalles: (prenda?.incluidos || []).filter((e) => complementos(tipo, prenda).includes(e)),
    confeccion: "Estándar",
    medidas: null,
  };
}


export function cambiarTipo(borrador, tipo) {
  exigir(Object.hasOwn(BASES, tipo), "Tipo no válido.");
  exigir(!borrador.prendaId || tipo === borrador.tipo, "Para cambiar el tipo, inicia desde cero.");
  borrador.tipo = tipo;
  if (tipo === "Traje" && !borrador.solapa) borrador.solapa = "Clásica";
  if (tipo !== "Traje" && !borrador.escote) borrador.escote = "Corazón";
  if (!siluetas(tipo).includes(borrador.silueta)) borrador.silueta = siluetas(tipo)[0];
  const permitidos = complementos(tipo, null);
  const retirados = borrador.detalles.filter((e) => !permitidos.includes(e));
  borrador.detalles = borrador.detalles.filter((e) => permitidos.includes(e));
  return retirados;
}


export function duplicarBorrador(casa, clienteId, cotizacionId, id = nuevoId("CONF")) {
  const cotizacion = casa.buscar("cotizaciones", cotizacionId);
  exigir(
    cotizacion && cotizacion.clienteId === clienteId,
    "La cotización no pertenece al perfil activo.",
  );
  return cotizacion.duplicar(id).toJSON();
}


export function configuracionValida(borrador, prenda) {
  const configuracion = new Configuracion(borrador);
  if (prenda)
    exigir(tipoPrenda(prenda) === configuracion.tipo, "El tipo no coincide con el diseño base.");
  configuracion.calcular(prenda);
  return configuracion;
}

export function guardarCotizacion(casa, clienteId, borrador, id = nuevoId("COT"), conversion = null) {
  exigir(casa.buscar("clientes", clienteId), "Selecciona un perfil válido.");
  const prenda = borrador.prendaId ? casa.buscar("prendas", borrador.prendaId) : null;
  return casa.crearCotizacion(id, clienteId, configuracionValida(borrador, prenda), new Date(), conversion);
}



export function estimacion(borrador, prenda) {
  const paraCalculo =
    borrador.confeccion === "A medida"
      ? { ...borrador, medidas: { pecho: 90, cintura: 70, cadera: 95, estatura: 165 } }
      : borrador;
  return configuracionValida(paraCalculo, prenda).calcular(prenda);
}
