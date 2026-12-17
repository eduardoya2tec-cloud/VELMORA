import { plantilla, elemento, boton, agregarOpciones } from "../componentes/dom.js";
import { textoConversion } from "../modelo/conversion.js";
import { VistaPreliminar } from "./VistaPreliminar.js";
import { FormularioAdmin } from "../componentes/FormularioAdmin.js";
import {
  ENTIDADES_EDITABLES,
  NOMBRES_ADMIN,
  PREFIJOS_ADMIN,
  filtrarAdmin,
} from "../componentes/adminCampos.js";
import { montoMXN as moneda } from "../componentes/catalogo.js";
import { nuevoId, hoy } from "../modelo/validaciones.js";
import { ETAPAS } from "../modelo/Encargo.js";

const estadoActivo = (r) => (r.activo ? "Activo" : "Inactivo");



const COLUMNAS = {
  prendas: [
    ["Código", (r) => r.codigo],
    ["Nombre", (r) => r.nombre],
    ["División", (r) => r.division],
    ["Colección", (r, nombre) => nombre("colecciones", r.coleccionId)],
    ["Precio MXN", (r) => moneda(r.precioBase)],
    ["Estado", estadoActivo],
  ],
  colecciones: [
    ["Nombre", (r) => r.nombre],
    ["División", (r) => r.division],
    ["Temporada", (r) => r.temporada],
    ["Año", (r) => r.anio],
    ["Estado", estadoActivo],
  ],
  clientes: [
    ["Nombre", (r) => r.nombre],
    ["Correo", (r) => r.correo],
    ["Teléfono", (r) => r.telefono || "—"],
    ["País", (r) => r.pais || "—"],
  ],
  tecnicas: [
    ["Título", (r) => r.titulo],
    ["Categoría", (r) => r.categoria],
    ["Prendas", (r) => r.prendaIds.length],
  ],
  eventos: [
    ["Título", (r) => r.titulo],
    ["Fecha", (r) => r.fecha],
    ["Lugar", (r) => r.lugar],
    ["Colección", (r, nombre) => nombre("colecciones", r.coleccionId)],
  ],
  articulos: [
    ["Título", (r) => r.titulo],
    ["Autor", (r) => r.autor],
    ["Fecha", (r) => r.fecha],
    ["Categoría", (r) => r.categoria],
  ],
  citas: [
    ["ID", (r) => r.id],
    ["Cliente", (r, nombre) => nombre("clientes", r.clienteId)],
    ["Servicio", (r) => r.servicio],
    ["Fecha y hora", (r) => `${r.fecha} · ${r.hora}`],
    ["Estado", (r) => r.estado],
  ],
  cotizaciones: [
    ["ID", (r) => r.id],
    ["Cliente", (r, nombre) => nombre("clientes", r.clienteId)],
    ["Fecha", (r) => r.fecha],
    ["Total MXN", (r) => moneda(r.totalMXN)],
  ],
  encargos: [
    ["ID", (r) => r.id],
    ["Cliente", (r, nombre) => nombre("clientes", r.clienteId)],
    ["Cotización", (r) => r.cotizacionId],
    ["Entrega estimada", (r) => r.fechaEstimada],
    ["Estado / progreso", (r) => `${r.estado} · ${r.progreso}%`],
  ],
};


const FILTROS = {
  prendas: ["Gala", "Novia", "XV", "Activo", "Inactivo"],
  colecciones: ["Gala", "Novia", "XV", "Activo", "Inactivo"],
  citas: ["Pendiente", "Confirmada", "Cancelada", "Realizada"],
  encargos: [...ETAPAS, "Entregado"],
};






export class VistaAdminModulo extends VistaPreliminar {
  constructor(tipo, estado) {
    super({
      titulo: tipo === "contenido" ? "Contenido editorial" : NOMBRES_ADMIN[tipo],
      grupo: "Backstage · Gestión interna",
      descripcion: "Consulta y administra los registros de VELMORA.",
      subtitulo: "Registros",
      detalle: "",
      acciones: [{ texto: "Volver al resumen", vista: "administracion" }],
    });
    this.tipo = tipo;
    this.estado = estado;
    this.entidad = tipo === "contenido" ? "tecnicas" : tipo;
  }

  get casa() {
    return this.estado.casaDeModas;
  }

  get editable() {
    return ENTIDADES_EDITABLES.includes(this.entidad);
  }

  render() {
    const contenido = super.render();
    contenido.querySelector(".vista-preliminar").classList.add("vista-admin");
    this.panel = contenido.querySelector(".vista-panel");
    this.panel.querySelector(".sobrelinea").textContent = "Gestión administrativa";
    this.panel.querySelector('[data-campo="detalle"]').textContent =
      "Los cambios válidos se reflejan en la aplicación. Utiliza datos consistentes y recursos autorizados.";
    this.zona = elemento("div", "", "admin-modulo");
    this.panel.append(this.zona);
    this.mensaje = elemento("p", "", "admin-mensaje");
    this.mensaje.setAttribute("role", "status");
    this.guardado = elemento("p", this.estado.estadoGuardado, "nota-prototipo");
    this.zona.append(this.mensaje, this.guardado);
    if (this.tipo === "contenido") this.zona.append(this.pestanasContenido());
    this.controles = elemento("div"); 
    this.editor = elemento("div"); 
    this.zona.append(this.controles, this.editor);
    this.abrirListado(true);
    return contenido;
  }

  pestanasContenido() {
    const tabs = elemento("nav", "", "perfil-pestanas");
    tabs.setAttribute("aria-label", "Tipos de contenido");
    for (const tipo of ["tecnicas", "eventos", "articulos"]) {
      const b = boton(NOMBRES_ADMIN[tipo], () => {
        this.entidad = tipo;
        this.abrirListado(true);
        for (const n of tabs.children) n.setAttribute("aria-pressed", String(n === b));
      });
      b.dataset.entidad = tipo;
      b.setAttribute("aria-pressed", String(tipo === this.entidad));
      tabs.append(b);
    }
    return tabs;
  }

  unmount() {
    this.formulario?.destruir();
    this.formulario = null;
  }

  
  abrirListado(reiniciar = false) {
    this.unmount();
    if (reiniciar) {
      this.busqueda = "";
      this.filtro = "";
      this.fecha = "";
    }
    this.editor.replaceChildren();
    this.controles.hidden = false;
    this.controles.replaceChildren();
    if (!this.estado.datosListos) {
      this.controles.append(elemento("p", this.estado.estadoGuardado));
      return;
    }
    const barra = elemento("div", "", "admin-filtros");
    const campo = (titulo, control, id, evento, alCambiar) => {
      const d = elemento("div");
      const l = elemento("label", titulo);
      l.htmlFor = control.id = id;
      d.append(l, control);
      barra.append(d);
      control.addEventListener(evento, () => {
        alCambiar(control.value);
        this.actualizarTabla();
      });
    };
    const buscar = elemento("input");
    buscar.type = "search";
    buscar.placeholder = "Nombre, código, ID…";
    buscar.value = this.busqueda;
    campo("Buscar registros", buscar, "admin-buscar", "input", (v) => (this.busqueda = v));
    const filtros = FILTROS[this.entidad] ?? [];
    if (filtros.length) {
      const sel = elemento("select");
      sel.append(new Option("Todos", ""));
      for (const f of filtros) sel.append(new Option(f, f));
      sel.value = this.filtro;
      campo("Filtrar por división o estado", sel, "admin-filtro", "change", (v) => (this.filtro = v));
    }
    if (this.entidad === "citas") {
      const fecha = elemento("input");
      fecha.type = "date";
      fecha.value = this.fecha;
      campo("Fecha de cita", fecha, "admin-fecha", "change", (v) => (this.fecha = v));
    }
    barra.append(boton("Limpiar filtros", () => this.abrirListado(true)));
    if (this.editable) barra.append(boton("Nuevo registro", () => this.abrirFormulario(null), true));
    if (this.entidad === "encargos") barra.append(boton("Nuevo encargo", () => this.abrirEncargo(), true));
    this.total = elemento("p", "", "admin-total");
    this.total.setAttribute("aria-live", "polite");
    this.listado = elemento("div", "", "admin-tabla-wrap");
    this.controles.append(barra, this.total, this.listado);
    this.actualizarTabla();
  }

  
  celdas(r) {
    const nombre = (tipo, id) => this.casa.buscar(tipo, id)?.nombre || id;
    return COLUMNAS[this.entidad].map(([, valor]) => valor(r, nombre));
  }

  actualizarTabla() {
    
    const registros = this.casa.listar(this.entidad).map((r) => ({
      ...r.toJSON(),
      estado: typeof r.estado === "string" ? r.estado : undefined,
      progreso: r.progreso,
      nombreCliente: r.clienteId ? this.casa.buscar("clientes", r.clienteId)?.nombre : undefined,
      nombreColeccion: r.coleccionId ? this.casa.buscar("colecciones", r.coleccionId)?.nombre : undefined,
    }));
    const filas = filtrarAdmin(registros, this.busqueda, this.filtro, this.fecha);
    this.total.textContent = `${filas.length} de ${registros.length} registros`;
    this.listado.replaceChildren();
    if (!filas.length) {
      const texto = registros.length ? "No hay resultados con estos filtros." : "Todavía no hay registros.";
      this.listado.append(elemento("p", texto, "admin-vacio"));
      return;
    }
    const columnas = [...COLUMNAS[this.entidad].map(([titulo]) => titulo), "Acciones"];
    const tabla = elemento("table", "", "admin-tabla");
    const head = elemento("thead");
    const tr = elemento("tr");
    for (const c of columnas) {
      const th = elemento("th", c);
      th.scope = "col";
      tr.append(th);
    }
    head.append(tr);
    tabla.append(head);
    const body = elemento("tbody");
    for (const r of filas) {
      const fila = elemento("tr");
      fila.dataset.registro = r.id;
      for (const [i, c] of this.celdas(r).entries()) {
        const td = elemento("td", String(c ?? "—"));
        td.dataset.etiqueta = columnas[i];
        fila.append(td);
      }
      const acciones = elemento("td", "", "admin-acciones-celda");
      acciones.dataset.etiqueta = "Acciones";
      const grupo = elemento("div", "", "admin-acciones");
      grupo.append(...this.botonesFila(r));
      acciones.append(grupo);
      fila.append(acciones);
      body.append(fila);
    }
    tabla.append(body);
    this.listado.append(tabla);
  }

  
  botonesFila(r) {
    
    const accion = (texto, pregunta, operacion) =>
      boton(texto, () => this.confirmarOperacion(pregunta, operacion));
    const botones = [
      boton("Consultar", () => (this.editable ? this.abrirFormulario(r, true) : this.consultar(r))),
    ];
    if (this.editable) {
      botones.push(boton("Editar", () => this.abrirFormulario(r)));
      if (["prendas", "colecciones"].includes(this.entidad))
        botones.push(
          accion(
            r.activo ? "Desactivar" : "Activar",
            r.activo ? "¿Desactivar este registro?" : "¿Activar este registro?",
            (c) => c.editar(this.entidad, r.id, { activo: !r.activo }),
          ),
        );
      botones.push(
        accion("Eliminar", "¿Eliminar este registro? Solo se permite si no rompe referencias.", (c) =>
          c.eliminar(this.entidad, r.id),
        ),
      );
    }
    if (this.entidad === "citas") {
      const cita = this.casa.buscar("citas", r.id);
      if (r.estado === "Pendiente" && cita.inicio > new Date())
        botones.push(
          accion("Confirmar", "¿Confirmar la cita?", (c) => c.cambiarEstadoCita(r.id, "Confirmada")),
        );
      if (cita.activa)
        botones.push(
          accion("Cancelar cita", "¿Cancelar la cita y liberar el horario?", (c) =>
            c.cambiarEstadoCita(r.id, "Cancelada"),
          ),
        );
      if (r.estado === "Confirmada" && cita.inicio <= new Date())
        botones.push(
          accion("Marcar realizada", "¿Marcar la cita como realizada?", (c) =>
            c.cambiarEstadoCita(r.id, "Realizada"),
          ),
        );
    }
    if (this.entidad === "cotizaciones")
      botones.push(
        accion("Eliminar", "¿Eliminar la cotización? Debe estar libre de referencias.", (c) =>
          c.eliminar("cotizaciones", r.id),
        ),
      );
    if (this.entidad === "encargos" && r.completadas < ETAPAS.length) {
      const etapa = ETAPAS[r.completadas];
      botones.push(
        accion(`Completar ${etapa}`, "¿Registrar el avance de esta etapa?", (c) =>
          c.avanzarEncargo(r.id, etapa),
        ),
      );
    }
    return botones;
  }

  
  registrarCambio(accion) {
    this.estado.operar(accion);
    this.guardado.textContent = this.estado.estadoGuardado;
    document.dispatchEvent(new Event("velmora:perfil"));
    this.mensaje.textContent = "Operación realizada. " + this.estado.estadoGuardado;
    this.abrirListado();
  }

  confirmarOperacion(pregunta, accion) {
    if (!confirm(pregunta)) return;
    try {
      this.registrarCambio(accion);
    } catch (error) {
      this.mensaje.textContent = "Operación rechazada: " + error.message;
    }
  }

  
  abrirFormulario(r, consulta = false) {
    this.controles.hidden = true;
    this.mensaje.textContent = "";
    this.unmount();
    const alGuardar = (datos) => {
      const desactiva = r && r.activo && !datos.activo && ["prendas", "colecciones"].includes(this.entidad);
      if (desactiva && !confirm("¿Desactivar este registro?")) return;
      this.registrarCambio((c) =>
        r
          ? c.editar(this.entidad, r.id, datos)
          : c.registrar(this.entidad, { ...datos, id: nuevoId(PREFIJOS_ADMIN[this.entidad]) }),
      );
    };
    this.formulario = new FormularioAdmin(this.entidad, this.casa, r, alGuardar, () => this.abrirListado(), consulta);
    this.editor.replaceChildren(this.formulario.render());
    this.editor.querySelector("h2").tabIndex = -1;
    this.editor.querySelector("h2").focus();
  }

  
  consultar(r) {
    this.controles.hidden = true;
    this.editor.replaceChildren();
    const panel = elemento("div", "", "admin-form");
    panel.append(elemento("h2", "Detalle del registro"));
    const dl = elemento("dl", "", "admin-detalle");
    const agregar = (nombre, valor) => {
      const d = elemento("div");
      d.append(elemento("dt", nombre), elemento("dd", String(valor ?? "—")));
      dl.append(d);
    };
    this.celdas(r).forEach((v, i) => agregar(COLUMNAS[this.entidad][i][0], v));
    if (this.entidad === "citas") {
      agregar("División", r.division);
      agregar("Diseño", r.prendaId);
      agregar("Cotización", r.cotizacionId);
      agregar("Observaciones", r.observaciones);
      agregar("Registro", r.fechaRegistro);
    }
    if (this.entidad === "cotizaciones") {
      const d = r.desglose;
      agregar("Conversión", r.conversion ? textoConversion(r.conversion) : "No guardada");
      agregar(
        "Configuración",
        Object.entries(r.configuracion)
          .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
          .join("\n"),
      );
      agregar(
        "Desglose",
        `Base: ${moneda(d.base)}\nTejido: ${moneda(d.tejido)}\n${d.extras.map((e) => `${e.nombre}: ${moneda(e.importe)}`).join("\n")}\nConfección: ${moneda(d.confeccion)}`,
      );
    }
    if (r.historial)
      agregar(
        "Historial",
        r.historial.map((h) => `${h.fecha} · ${h.etapa || h.estado}`).join("\n") || "Sin cambios registrados",
      );
    panel.append(dl, boton("Cerrar consulta", () => this.abrirListado()));
    this.editor.append(panel);
  }

  
  abrirEncargo() {
    this.controles.hidden = true;
    const form = plantilla("plantilla-nuevo-encargo").querySelector("form");
    const encargos = this.casa.listar("encargos");
    const cotizaciones = this.casa
      .listar("cotizaciones")
      .filter((c) => !encargos.some((e) => e.cotizacionId === c.id));
    const sel = form.querySelector("#admin-cotizacion");
    const fecha = form.querySelector("#admin-entrega");
    const msg = form.querySelector(".admin-error");
    fecha.min = hoy();
    agregarOpciones(
      sel,
      cotizaciones.map((c) => c.id),
      (id) => {
        const cot = this.casa.buscar("cotizaciones", id);
        return `${id} · ${this.casa.buscar("clientes", cot.clienteId)?.nombre} · ${moneda(cot.totalMXN)}`;
      },
    );
    form.querySelector("[type=submit]").disabled = !cotizaciones.length;
    if (!cotizaciones.length) msg.textContent = "No hay cotizaciones disponibles sin encargo.";
    form.querySelector("[data-limpiar-encargo]").addEventListener("click", () => {
      form.reset();
      msg.textContent = "";
    });
    form.querySelector("[data-cancelar-encargo]").addEventListener("click", () => this.abrirListado());
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      try {
        const cot = this.casa.buscar("cotizaciones", sel.value);
        this.registrarCambio((c) =>
          c.registrar("encargos", {
            id: nuevoId("ENC"),
            clienteId: cot.clienteId,
            cotizacionId: cot.id,
            fechaEstimada: fecha.value,
            completadas: 0,
            historial: [],
          }),
        );
      } catch (error) {
        msg.textContent = error.message;
      }
    });
    this.editor.replaceChildren(form);
  }
}
