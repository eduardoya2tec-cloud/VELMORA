import {
  plantilla,
  elemento,
  botonVista,
  mostrarPares,
  agregarOpciones,
} from "../componentes/dom.js";
import { textoConversion } from "../modelo/conversion.js";
import {
  moneda,
  tarjetaPrenda,
  catalogoActivo,
  nombreDivision,
} from "../componentes/catalogo.js";
import {
  registrosPerfil,
  cotizacionReferenciada,
  cancelarCitaPropia,
  eliminarCotizacionPropia,
} from "../componentes/perfil.js";
import { ETAPAS } from "../modelo/Encargo.js";

const titulos = {
  favoritos: "Favoritos",
  cotizaciones: "Cotizaciones",
  citas: "Citas",
  encargos: "Encargos",
};
const vacios = {
  favoritos: [
    "Todavía no tienes diseños favoritos.",
    "Explorar colecciones",
    "colecciones",
  ],
  cotizaciones: ["Todavía no tienes cotizaciones.", "Ir al Atelier", "atelier"],
  citas: ["Todavía no tienes citas registradas.", "Ir a Citas", "citas"],
  encargos: [
    "Todavía no tienes encargos.",
    "Consultar cotizaciones",
    "cotizaciones",
  ],
};


function fechaCorta(valor) {
  if (!valor) return "—";
  const [anio, mes, dia] = valor.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}





export class VistaPerfil {
  constructor(estado) {
    this.estado = estado;
    this.titulo = "Mi perfil";
  }

  render(contexto = {}) {
    const nodo = plantilla("plantilla-perfil");
    const selector = nodo.querySelector("#selector-perfil");
    const nombre = nodo.querySelector("[data-nombre-perfil]");
    const contacto = nodo.querySelector("[data-contacto-perfil]");
    const estadoPerfil = nodo.querySelector("[data-estado-perfil]");
    const aviso = nodo.querySelector("[data-aviso-perfil]");
    const titulo = nodo.querySelector("#titulo-apartado-perfil");
    const listado = nodo.querySelector("[data-listado-perfil]");
    const pestanas = [...nodo.querySelectorAll("[data-pestana]")];
    let seccion = Object.hasOwn(titulos, contexto.seccion)
      ? contexto.seccion
      : "favoritos";
    const clientes = this.estado.casaDeModas.listar("clientes");
    const opcion = new Option("Selecciona un perfil", "");
    opcion.disabled = true;
    selector.append(opcion);
    agregarOpciones(
      selector,
      clientes.map((c) => c.id),
      (id) => clientes.find((c) => c.id === id).nombre,
    );
    selector.disabled = !this.estado.datosListos || !clientes.length;
    const actualizar = (mensaje = "") => {
      const casa = this.estado.casaDeModas;
      const id = this.estado.perfilActivo;
      const cliente = casa.buscar("clientes", id);
      selector.value = cliente?.id || "";
      nombre.textContent = cliente?.nombre || "Sin perfil activo";
      contacto.textContent = cliente
        ? `${cliente.correo}${cliente.pais ? " · " + cliente.pais : ""}`
        : "";
      estadoPerfil.textContent = this.estado.estadoGuardado;
      const registros = registrosPerfil(casa, id);
      for (const b of pestanas) {
        const clave = b.dataset.pestana;
        b.setAttribute("aria-pressed", String(clave === seccion));
        b.querySelector("[data-total]").textContent = cliente
          ? `(${registros[clave].length})`
          : "";
      }
      titulo.textContent = titulos[seccion];
      aviso.textContent = mensaje;
      listado.replaceChildren();
      listado.className =
        seccion === "favoritos" ? "rejilla-catalogo" : "registros-perfil";
      if (!this.estado.datosListos || !cliente) {
        aviso.textContent = !this.estado.datosListos
          ? this.estado.estadoGuardado
          : clientes.length
            ? "Selecciona un perfil para consultar sus registros."
            : "No hay perfiles disponibles. Puedes registrarlos o restaurarlos desde Administración.";
        if (this.estado.datosListos && !clientes.length)
          listado.append(botonVista("Gestión de datos", "admin-datos"));
        return;
      }
      if (!registros[seccion].length) {
        const [texto, accion, destino] = vacios[seccion];
        const panel = elemento("div", "", "perfil-vacio");
        const p = elemento("p", texto);
        const b = botonVista(accion, seccion === "encargos" ? null : destino);
        if (seccion === "encargos")
          b.addEventListener("click", () => cambiar("cotizaciones"));
        panel.append(p, b);
        listado.append(panel);
        return;
      }
      const refrescar = (mensaje) => {
        actualizar(mensaje);
        titulo.focus();
      };
      if (seccion === "favoritos") {
        const { colecciones } = catalogoActivo(casa);
        for (const prenda of registros.favoritos) {
          listado.append(
            tarjetaPrenda(
              prenda,
              colecciones.find((c) => c.id === prenda.coleccionId),
              "perfil",
              this.estado,
              refrescar,
            ),
          );
        }
      } else {
        const ordenar = (a, b) =>
          (b.fecha || b.fechaEstimada).localeCompare(
            a.fecha || a.fechaEstimada,
          );
        for (const registro of registros[seccion].sort(ordenar)) {
          listado.append(
            this.tarjetaRegistro(seccion, registro, cliente.id, refrescar),
          );
        }
      }
    };
    const cambiar = (clave) => {
      seccion = clave;
      this.estado.cambiarVista("perfil", { seccion });
      actualizar();
    };
    for (const b of pestanas)
      b.addEventListener("click", () => cambiar(b.dataset.pestana));
    selector.addEventListener("change", () => {
      try {
        this.estado.seleccionarPerfil(selector.value);
        actualizar("Perfil seleccionado. Solo se muestran sus registros.");
        document.dispatchEvent(new Event("velmora:perfil"));
      } catch (error) {
        aviso.textContent = error.message;
      }
    });
    actualizar();
    return nodo;
  }

  tarjetaRegistro(seccion, r, clienteId, actualizar) {
    const casa = this.estado.casaDeModas;
    const nodo = plantilla("plantilla-registro-perfil");
    const titulo = nodo.querySelector("[data-titulo]");
    const resumen = nodo.querySelector("[data-resumen]");
    const dl = nodo.querySelector("[data-detalle-registro]");
    const acciones = nodo.querySelector("[data-acciones]");
    nodo.querySelector("[data-id]").textContent = r.id;
    const ejecutar = (pregunta, operacion, mensaje) => {
      if (!window.confirm(pregunta)) return;
      try {
        this.estado.operar(operacion);
        actualizar(`${mensaje} ${this.estado.estadoGuardado}`);
      } catch (error) {
        actualizar(error.message);
      }
    };
    if (seccion === "cotizaciones") {
      const c = r.configuracion;
      const prenda = casa.buscar("prendas", c.prendaId);
      titulo.textContent =
        prenda?.nombre || `Diseño ${nombreDivision(c.tipo)} a personalizar`;
      resumen.textContent = `${fechaCorta(r.fecha)} · ${moneda(r.totalMXN)}`;
      mostrarPares(
        dl,
        Object.entries({
          Tipo: nombreDivision(c.tipo),
          Silueta: c.silueta,
          Tejido: c.tejido,
          Color: c.color,
          Detalles: c.detalles.join(", ") || "Ninguno",
          Confección: c.confeccion,
          "Escote o solapa": c.escote || c.solapa || "—",
          Mangas: c.mangas,
          Medidas: c.medidas
            ? `${c.medidas.pecho} / ${c.medidas.cintura} / ${c.medidas.cadera} / ${c.medidas.estatura} cm (pecho / cintura / cadera / estatura)`
            : "No aplican",
          Base: moneda(r.desglose.base),
          "Suplemento de tejido": moneda(r.desglose.tejido),
          Extras:
            r.desglose.extras
              .map((e) => `${e.nombre}: ${moneda(e.importe)}`)
              .join(" · ") || "Ninguno",
          "Suplemento de confección": moneda(r.desglose.confeccion),
          Total: moneda(r.totalMXN),
          Conversión: r.conversion
            ? textoConversion(r.conversion)
            : "No guardada",
        }),
      );
      const eliminar = botonVista("Eliminar cotización");
      eliminar.disabled = cotizacionReferenciada(casa, r.id);
      if (eliminar.disabled) {
        acciones.append(
          elemento(
            "p",
            "Cotización vinculada a una cita o encargo; no se puede eliminar.",
            "nota-prototipo",
          ),
        );
      }
      eliminar.addEventListener("click", () =>
        ejecutar(
          "¿Eliminar esta cotización?",
          (c) => eliminarCotizacionPropia(c, clienteId, r.id),
          "Cotización eliminada.",
        ),
      );
      const duplicar = botonVista("Duplicar como borrador", "atelier", {
        cotizacionId: r.id,
      });
      const cita = botonVista("Solicitar cita", "citas", {
        cotizacionId: r.id,
      });
      acciones.append(duplicar, cita, eliminar);
    } else if (seccion === "citas") {
      titulo.textContent = r.servicio;
      resumen.textContent = `${fechaCorta(r.fecha)} · ${r.hora} · ${r.estado}`;
      mostrarPares(
        dl,
        Object.entries({
          División: nombreDivision(r.division),
          Diseño:
            casa.buscar("prendas", r.prendaId)?.nombre || "Sin diseño asociado",
          Cotización: r.cotizacionId || "Sin cotización asociada",
          Observaciones: r.observaciones || "Ninguna",
          Registro: fechaCorta(r.fechaRegistro),
          Historial:
            r.historial
              .map(
                (h) => `${h.anterior} → ${h.estado} (${fechaCorta(h.fecha)})`,
              )
              .join(" · ") || "Sin cambios de estado",
        }),
      );
      if (r.activa) {
        const cancelar = botonVista("Cancelar cita");
        cancelar.addEventListener("click", () =>
          ejecutar(
            "¿Cancelar esta solicitud? El horario quedará disponible.",
            (c) => cancelarCitaPropia(c, clienteId, r.id),
            "Cita cancelada.",
          ),
        );
        acciones.append(cancelar);
      }
    } else {
      const cot = casa.buscar("cotizaciones", r.cotizacionId);
      titulo.textContent =
        casa.buscar("prendas", cot?.configuracion.prendaId)?.nombre ||
        `Encargo ${nombreDivision(cot?.configuracion.tipo || "")}`;
      resumen.textContent = `${r.estado} · Entrega estimada: ${fechaCorta(r.fechaEstimada)}`;
      const progreso = document.createElement("progress");
      progreso.max = 100;
      progreso.value = r.progreso;
      progreso.setAttribute(
        "aria-label",
        `Progreso de ${r.id}: ${r.progreso}%`,
      );
      const texto = elemento(
        "p",
        `${r.progreso}% · ${r.completadas} de ${ETAPAS.length} etapas completadas`,
      );
      resumen.after(progreso, texto);
      mostrarPares(
        dl,
        Object.entries({
          Cotización: r.cotizacionId,
          "Etapas completadas":
            ETAPAS.slice(0, r.completadas).join(" · ") || "Ninguna",
          "Etapa actual": r.estado,
          Historial:
            r.historial
              .map((h) => `${h.etapa} (${fechaCorta(h.fecha)})`)
              .join(" · ") || "Sin avances registrados",
        }),
      );
    }
    return nodo;
  }
}
