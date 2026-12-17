import { crearPrenda } from "./Prenda.js";
import { Coleccion } from "./Coleccion.js";
import { Cliente } from "./Cliente.js";
import { Cita } from "./Cita.js";
import { Cotizacion } from "./Cotizacion.js";
import { Encargo } from "./Encargo.js";
import { Tecnica } from "./Tecnica.js";
import { Evento } from "./Evento.js";
import { Articulo } from "./Articulo.js";
import { divisionDeTipo } from "./Configuracion.js";
import { exigir, copia, id } from "./validaciones.js";


const fabricas = {
  colecciones: (d) => new Coleccion(d),
  prendas: crearPrenda,
  clientes: (d) => new Cliente(d),
  citas: (d) => new Cita(d),
  cotizaciones: (d) => new Cotizacion(d),
  encargos: (d) => new Encargo(d),
  tecnicas: (d) => new Tecnica(d),
  eventos: (d) => new Evento(d),
  articulos: (d) => new Articulo(d),
};

const editables = ["prendas", "colecciones", "clientes", "tecnicas", "eventos", "articulos"];







export class CasaDeModas {
  #registros = {};
  #favoritos;

  constructor(datos = {}) {
    for (const tipo of Object.keys(fabricas)) {
      const registros = datos[tipo] ?? [];
      exigir(Array.isArray(registros), `Se requiere un arreglo de ${tipo}.`);
      this.#registros[tipo] = registros.map((d) => fabricas[tipo](d));
    }
    this.#favoritos = copia(datos.favoritos ?? []);
    this.#validar(this.#registros, this.#favoritos);
  }

  
  #validar(r, favoritos) {
    const buscar = (tipo, id) => r[tipo].find((x) => x.id === id);
    const unicos = (valores) => new Set(valores).size === valores.length;

    
    const ids = new Set();
    for (const registros of Object.values(r))
      for (const x of registros) {
        exigir(!ids.has(x.id), `ID duplicado: ${x.id}`);
        ids.add(x.id);
      }
    exigir(unicos(r.prendas.map((p) => p.codigo)), "Código de prenda duplicado.");
    exigir(unicos(r.clientes.map((c) => c.correo)), "Correo de cliente duplicado.");

    
    for (const p of r.prendas) {
      const c = buscar("colecciones", p.coleccionId);
      exigir(
        c && c.division === p.division && (!p.activo || c.activo),
        "Colección inexistente, incompatible o inactiva.",
      );
    }

    
    for (const c of r.cotizaciones) {
      exigir(buscar("clientes", c.clienteId), "Cliente de cotización inexistente.");
      if (c.configuracion.prendaId)
        exigir(buscar("prendas", c.configuracion.prendaId), "Prenda de cotización inexistente.");
    }

    
    const horarios = new Set();
    for (const c of r.citas) {
      exigir(buscar("clientes", c.clienteId), "Cliente de cita inexistente.");
      if (c.prendaId)
        exigir(buscar("prendas", c.prendaId)?.division === c.division, "Prenda de cita incompatible.");
      if (c.cotizacionId) {
        const cot = buscar("cotizaciones", c.cotizacionId);
        exigir(cot && cot.clienteId === c.clienteId, "Cotización de cita incompatible.");
        exigir(
          divisionDeTipo(cot.configuracion.tipo) === c.division,
          "División de cotización incompatible.",
        );
        if (c.prendaId)
          exigir(cot.configuracion.prendaId === c.prendaId, "Referencias de cita incompatibles.");
      }
      if (c.activa) {
        const horario = `${c.fecha} ${c.hora}`;
        exigir(!horarios.has(horario), "Horario de cita ocupado.");
        horarios.add(horario);
      }
    }

    
    const encargadas = new Set();
    for (const e of r.encargos) {
      const cot = buscar("cotizaciones", e.cotizacionId);
      exigir(
        cot && cot.clienteId === e.clienteId && buscar("clientes", e.clienteId),
        "Encargo sin cotización o cliente compatible.",
      );
      exigir(!encargadas.has(e.cotizacionId), "Ya existe un encargo de esa cotización.");
      encargadas.add(e.cotizacionId);
    }

    
    for (const e of r.eventos) {
      exigir(buscar("colecciones", e.coleccionId), "Colección de evento inexistente.");
      exigir(
        e.prendaIds.every((i) => buscar("prendas", i)?.coleccionId === e.coleccionId),
        "Diseño de evento incompatible.",
      );
    }
    for (const e of [...r.tecnicas, ...r.articulos])
      exigir(e.prendaIds.every((i) => buscar("prendas", i)), "Referencia editorial inexistente.");

    
    exigir(Array.isArray(favoritos), "Favoritos inválidos.");
    const claves = new Set();
    for (const f of favoritos) {
      exigir(
        buscar("clientes", f.clienteId) && buscar("prendas", f.prendaId),
        "Favorito con referencia inexistente.",
      );
      const clave = JSON.stringify([f.clienteId, f.prendaId]);
      exigir(!claves.has(clave), "Favorito duplicado.");
      claves.add(clave);
    }
  }

  #tipo(tipo) {
    exigir(Object.hasOwn(fabricas, tipo), "Entidad desconocida.");
  }

  
  #guardar(tipo, registros, favoritos = this.#favoritos) {
    const candidato = { ...this.#registros, [tipo]: registros };
    this.#validar(candidato, favoritos);
    this.#registros = candidato;
    this.#favoritos = favoritos;
  }

  
  #reemplazar(tipo, registro) {
    this.#guardar(
      tipo,
      this.#registros[tipo].map((x) => (x.id === registro.id ? registro : x)),
    );
    return fabricas[tipo](registro.toJSON());
  }

  
  listar(tipo) {
    this.#tipo(tipo);
    return this.#registros[tipo].map((x) => fabricas[tipo](x.toJSON()));
  }

  buscar(tipo, id) {
    this.#tipo(tipo);
    const registro = this.#registros[tipo].find((x) => x.id === id);
    return registro ? fabricas[tipo](registro.toJSON()) : null;
  }

  
  registrar(tipo, datos, ahora = new Date()) {
    this.#tipo(tipo);
    const x = fabricas[tipo](datos);
    if (tipo === "citas") x.validarNueva(ahora);
    if (tipo === "encargos") x.validarNuevo(ahora);
    this.#guardar(tipo, [...this.#registros[tipo], x]);
    return fabricas[tipo](x.toJSON());
  }

  editar(tipo, identificador, cambios) {
    exigir(editables.includes(tipo), "Esta entidad requiere una operación específica.");
    const x = this.buscar(tipo, identificador);
    exigir(x, "Registro inexistente.");
    if (tipo === "colecciones" && cambios.division && cambios.division !== x.division)
      exigir(
        !this.#registros.prendas.some((p) => p.coleccionId === x.id),
        "No se puede cambiar la división de una colección con prendas.",
      );
    x.modificar(cambios);
    return this.#reemplazar(tipo, x);
  }

  eliminar(tipo, identificador) {
    exigir([...editables, "cotizaciones"].includes(tipo), "El historial no se puede eliminar.");
    exigir(this.buscar(tipo, identificador), "Registro inexistente.");
    this.#guardar(tipo, this.#registros[tipo].filter((x) => x.id !== identificador));
  }

  
  cambiarEstadoCita(identificador, estado, ahora = new Date()) {
    const cita = this.buscar("citas", identificador);
    exigir(cita, "Cita inexistente.");
    cita.cambiarEstado(estado, ahora);
    return this.#reemplazar("citas", cita);
  }

  avanzarEncargo(identificador, etapa, ahora = new Date()) {
    const encargo = this.buscar("encargos", identificador);
    exigir(encargo, "Encargo inexistente.");
    encargo.avanzar(etapa, ahora);
    return this.#reemplazar("encargos", encargo);
  }

  crearCotizacion(identificador, clienteId, configuracion, ahora = new Date(), conversion = null) {
    const prenda = configuracion.prendaId ? this.buscar("prendas", configuracion.prendaId) : null;
    const c = Cotizacion.crear(identificador, clienteId, configuracion, prenda, ahora, conversion);
    return this.registrar("cotizaciones", c.toJSON());
  }

  
  agregarFavorito(clienteId, prendaId) {
    exigir(this.buscar("prendas", prendaId)?.activo, "Prenda no disponible.");
    if (this.#favoritos.some((f) => f.clienteId === clienteId && f.prendaId === prendaId))
      return false;
    const candidato = [...this.#favoritos, { clienteId: id(clienteId), prendaId: id(prendaId) }];
    this.#validar(this.#registros, candidato);
    this.#favoritos = candidato;
    return true;
  }

  quitarFavorito(clienteId, prendaId) {
    this.#favoritos = this.#favoritos.filter(
      (f) => f.clienteId !== clienteId || f.prendaId !== prendaId,
    );
  }

  favoritosDe(clienteId) {
    return this.#favoritos
      .filter((f) => f.clienteId === clienteId)
      .map((f) => this.buscar("prendas", f.prendaId))
      .filter((p) => p?.activo);
  }

  
  registrosDe(tipo, clienteId) {
    exigir(["citas", "cotizaciones", "encargos"].includes(tipo), "Entidad sin perfil.");
    return this.listar(tipo).filter((x) => x.clienteId === clienteId);
  }

  
  indicadores() {
    const r = this.#registros;
    return {
      prendasActivas: r.prendas.filter((p) => p.activo).length,
      coleccionesActivas: r.colecciones.filter((c) => c.activo).length,
      citasPendientes: r.citas.filter((c) => c.estado === "Pendiente").length,
      encargosEnProceso: r.encargos.filter((e) => e.estado !== "Entregado").length,
    };
  }

  toJSON() {
    const datos = {};
    for (const tipo of Object.keys(fabricas)) datos[tipo] = this.#registros[tipo].map((x) => x.toJSON());
    return { ...datos, favoritos: copia(this.#favoritos) };
  }
}
