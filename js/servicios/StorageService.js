import { CasaDeModas } from "../modelo/CasaDeModas.js";
import { exigir } from "../modelo/validaciones.js";
import { ACTUALIZACIONES } from "./migraciones.js";

export const CLAVE_STORAGE = "velmora-v1";
export const VERSION_STORAGE = 1;
export const ENTIDADES = [
  "colecciones",
  "prendas",
  "clientes",
  "citas",
  "cotizaciones",
  "encargos",
  "tecnicas",
  "eventos",
  "articulos",
  "favoritos",
];








export class StorageService {
  constructor(almacenamiento, fetcher = (...args) => fetch(...args)) {
    this.almacenamiento = almacenamiento;
    this.fetcher = fetcher;
    this.protegido = false;
  }

  validarDatos(datos) {
    exigir(datos && typeof datos === "object" && !Array.isArray(datos), "Datos inválidos.");
    for (const entidad of ENTIDADES)
      exigir(Array.isArray(datos[entidad]), `Falta el arreglo ${entidad}.`);
    return new CasaDeModas(datos);
  }

  
  reconstruir(texto) {
    let actualizado = false;
    const respaldo = JSON.parse(texto, (clave, valor) => {
      if (typeof valor === "string" && Object.hasOwn(ACTUALIZACIONES, valor)) {
        actualizado = true;
        return ACTUALIZACIONES[valor];
      }
      return valor;
    });
    exigir(respaldo && respaldo.version === VERSION_STORAGE, "Versión de respaldo incompatible.");
    const casa = this.validarDatos(respaldo.datos);
    const perfil = respaldo.perfilActivo;
    exigir(
      perfil === null || (typeof perfil === "string" && casa.buscar("clientes", perfil)),
      "Perfil activo inválido.",
    );
    return { casa, perfilActivo: perfil, actualizado };
  }

  serializar(casa, perfilActivo) {
    return JSON.stringify({ version: VERSION_STORAGE, datos: casa.toJSON(), perfilActivo }, null, 2);
  }

  
  async cargarSemillas() {
    const controlador = new AbortController();
    const tiempo = setTimeout(() => controlador.abort(), 15000);
    try {
      const respuesta = await this.fetcher("datos/semillas.json", {
        signal: controlador.signal,
        cache: "no-cache",
      });
      if (!respuesta.ok)
        throw new Error(`No se pudieron cargar las semillas (HTTP ${respuesta.status}).`);
      const casa = this.validarDatos(await respuesta.json());
      return { casa, perfilActivo: casa.listar("clientes")[0]?.id ?? null };
    } finally {
      clearTimeout(tiempo);
    }
  }

  async cargar() {
    let advertencia = "";
    try {
      const texto = this.almacenamiento.getItem(CLAVE_STORAGE);
      if (texto !== null) {
        try {
          const datos = this.reconstruir(texto);
          
          const estado = datos.actualizado
            ? this.guardar(datos.casa, datos.perfilActivo)
            : "Guardado local recuperado.";
          return { ...datos, estado };
        } catch {
          this.protegido = true;
          advertencia =
            "El respaldo local es inválido. Se conserva sin cambios; importa o restablece para reemplazarlo.";
        }
      }
    } catch {
      advertencia =
        "No se pudo leer el almacenamiento local. Se intentará cargar la información disponible en memoria.";
    }
    const datos = await this.cargarSemillas();
    if (advertencia) return { ...datos, estado: advertencia };
    return { ...datos, estado: this.guardar(datos.casa, datos.perfilActivo) };
  }

  
  guardar(casa, perfilActivo, reemplazar = false) {
    if (this.protegido && !reemplazar)
      return "Cambios solo en memoria: respaldo local inválido protegido.";
    try {
      const texto = this.serializar(casa, perfilActivo);
      this.reconstruir(texto); 
      this.almacenamiento.setItem(CLAVE_STORAGE, texto);
      this.protegido = false;
      return "Datos guardados en este navegador.";
    } catch {
      return "No se pudo guardar. Los cambios permanecen solo en memoria.";
    }
  }
}
