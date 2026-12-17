import { Entidad } from "./Entidad.js";
import { id, referencia, opcion, numero, lista, exigir } from "./validaciones.js";


export const BASES = { Gala: 18000, Novia: 35000, XV: 18000, Cóctel: 12000, Traje: 16000 };
export const TEJIDOS = { Satén: 2500, Organza: 3500, Seda: 4500, "Tul bordado": 4500, Encaje: 6500 };
export const EXTRAS = { Bordado: 8500, Cristales: 4500, Capa: 2800, Sobrefalda: 5000, Tiara: 1800, Velo: 2000 };
export const COLORES = ["Negro", "Marfil", "Champagne", "Borgoña", "Esmeralda", "Azul royal", "Rosa"];
export const ESCOTES = ["Corazón", "V", "Redondo"];
export const SOLAPAS = ["Clásica", "Pico"];
export const MANGAS = ["Sin mangas", "Corta", "Larga"];
export const SUPLEMENTO_A_MEDIDA = 5000;


export const siluetas = (tipo) =>
  tipo === "Traje" ? ["Recta", "Entallada"] : ["Princesa", "Línea A", "Sirena"];


export const divisionDeTipo = (tipo) => (["Cóctel", "Traje"].includes(tipo) ? "Gala" : tipo);


export function extrasCompatibles(tipo) {
  return Object.keys(EXTRAS).filter(
    (e) =>
      e === "Bordado" ||
      (tipo !== "Traje" && ["Capa", "Cristales"].includes(e)) ||
      (tipo === "XV" && ["Tiara", "Sobrefalda"].includes(e)) ||
      (tipo === "Novia" && e === "Velo"),
  );
}


export function totalDesglose({ base, tejido, extras, confeccion }) {
  const suma = base + tejido + extras.reduce((s, e) => s + e.importe, 0) + confeccion;
  return Math.round(suma * 100) / 100;
}


export class Configuracion extends Entidad {
  validar(d) {
    const tipo = opcion(d.tipo, Object.keys(BASES), "Tipo");
    const traje = tipo === "Traje";
    const confeccion = opcion(d.confeccion, ["Estándar", "A medida"], "Confección");
    const detalles = lista(d.detalles ?? [], "Detalles").map((x) =>
      opcion(x, extrasCompatibles(tipo), "Detalle incompatible"),
    );
    let medidas = null;
    if (confeccion === "A medida") {
      exigir(d.medidas && typeof d.medidas === "object", "Se requieren medidas completas.");
      medidas = {
        pecho: numero(d.medidas.pecho, "Busto/pecho", 30, 250),
        cintura: numero(d.medidas.cintura, "Cintura", 30, 250),
        cadera: numero(d.medidas.cadera, "Cadera", 30, 250),
        estatura: numero(d.medidas.estatura, "Estatura", 80, 230),
      };
    }
    return {
      id: id(d.id),
      prendaId: referencia(d.prendaId),
      tipo,
      silueta: opcion(d.silueta, siluetas(tipo), "Silueta"),
      tejido: opcion(d.tejido, Object.keys(TEJIDOS), "Tejido"),
      color: opcion(d.color, COLORES, "Color"),
      escote: traje ? null : opcion(d.escote ?? "Corazón", ESCOTES, "Escote"),
      solapa: traje ? opcion(d.solapa ?? "Clásica", SOLAPAS, "Solapa") : null,
      mangas: opcion(d.mangas ?? "Sin mangas", MANGAS, "Mangas"),
      detalles,
      confeccion,
      medidas,
    };
  }

  
  
  calcular(prenda = null) {
    exigir(
      (prenda?.id ?? null) === this.prendaId,
      "La prenda base no corresponde a la configuración.",
    );
    if (prenda) {
      exigir(prenda.activo, "La prenda base no está activa.");
      exigir(prenda.division === divisionDeTipo(this.tipo), "Tipo incompatible con prenda base.");
      exigir(
        this.detalles.every((e) => prenda.complementos.includes(e) || prenda.incluidos.includes(e)),
        "Complemento no admitido por la prenda.",
      );
    }
    const desglose = {
      base: prenda ? prenda.precioBase : BASES[this.tipo],
      tejido: prenda && prenda.material === this.tejido ? 0 : TEJIDOS[this.tejido],
      extras: this.detalles
        .filter((e) => !prenda?.incluidos.includes(e))
        .map((nombre) => ({ nombre, importe: EXTRAS[nombre] })),
      confeccion: this.confeccion === "A medida" ? SUPLEMENTO_A_MEDIDA : 0,
    };
    return { ...desglose, totalMXN: totalDesglose(desglose) };
  }
}
