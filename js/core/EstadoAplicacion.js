import { CasaDeModas } from "../modelo/CasaDeModas.js";
import { exigir } from "../modelo/validaciones.js";





export class EstadoAplicacion {
  constructor(storage = null) {
    this.casaDeModas = new CasaDeModas();
    this.storage = storage;
    this.revisionDatos = 0;
    this.alCambiarGuardado = null;
    this.perfilActivo = null;
    this.estadoGuardado = "Cargando registros…";
    this.datosListos = false;
    this.cargando = true;
    this.vistaActual = "inicio";
    this.contextoActual = {};
    this.ultimaPublica = { vista: "inicio", contexto: {} };
  }

  async inicializar() {
    try {
      const datos = await this.storage.cargar();
      this.casaDeModas = datos.casa;
      this.perfilActivo = datos.perfilActivo;
      this.estadoGuardado = datos.estado;
      this.datosListos = true;
    } finally {
      this.cargando = false;
    }
  }

  guardar(reemplazar = false) {
    exigir(this.datosListos, "Primero carga los registros.");
    this.estadoGuardado = this.storage.guardar(
      this.casaDeModas,
      this.perfilActivo,
      reemplazar,
    );
    this.alCambiarGuardado?.(this.estadoGuardado);
    return this.estadoGuardado;
  }

  
  
  operar(accion, seleccionarCliente = false) {
    exigir(
      this.datosListos && !this.cargando,
      "Espera a que termine la carga de registros.",
    );
    const candidato = new CasaDeModas(this.casaDeModas.toJSON());
    const resultado = accion(candidato);
    if (seleccionarCliente) {
      exigir(
        candidato.buscar("clientes", resultado?.clienteId),
        "Cliente de operación inexistente.",
      );
      this.perfilActivo = resultado.clienteId;
    }
    this.casaDeModas = candidato;
    if (this.perfilActivo && !candidato.buscar("clientes", this.perfilActivo))
      this.perfilActivo = null;
    this.guardar();
    return resultado;
  }

  seleccionarPerfil(id) {
    exigir(!this.cargando, "Espera a que termine la carga de registros.");
    exigir(
      this.datosListos && this.casaDeModas.buscar("clientes", id),
      "Cliente inexistente.",
    );
    this.perfilActivo = id;
    this.guardar();
  }

  exportar() {
    exigir(this.datosListos, "No hay registros cargados.");
    return this.storage.serializar(this.casaDeModas, this.perfilActivo);
  }

  importar(texto) {
    exigir(!this.cargando, "Espera a que termine la carga de datos.");
    const datos = this.storage.reconstruir(texto);
    return this.#reemplazar(datos);
  }

  async restablecer() {
    exigir(!this.cargando, "Ya hay una carga de datos en curso.");
    this.cargando = true;
    try {
      const datos = await this.storage.cargarSemillas();
      return this.#reemplazar(datos);
    } finally {
      this.cargando = false;
    }
  }

  
  #reemplazar(datos) {
    const estado = this.storage.guardar(datos.casa, datos.perfilActivo, true);

    exigir(
      estado === "Datos guardados en este navegador.",
      "No se pudo guardar el reemplazo. Se conservan los registros anteriores.",
    );
    this.casaDeModas = datos.casa;
    this.perfilActivo = datos.perfilActivo;
    this.datosListos = true;
    this.estadoGuardado = estado;
    this.revisionDatos++;
    this.alCambiarGuardado?.(estado);
    return estado;
  }

  get esAdministracion() {
    return (
      this.vistaActual === "administracion" ||
      this.vistaActual.startsWith("admin-")
    );
  }

  cambiarVista(vista, contexto = {}) {
    this.vistaActual = vista;
    this.contextoActual = { ...contexto };
    if (!this.esAdministracion)
      this.ultimaPublica = { vista, contexto: { ...contexto } };
  }
}
