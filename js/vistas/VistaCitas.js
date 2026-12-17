import { plantilla, elemento, boton, botonVista } from "../componentes/dom.js";
import { SERVICIOS } from "../modelo/Cita.js";
import { DIVISIONES, hoy } from "../modelo/validaciones.js";
import {
  catalogoActivo,
  nombreDivision,
  moneda,
  origenPrenda,
} from "../componentes/catalogo.js";
import {
  horariosCita,
  divisionCotizacion,
  clienteDeSolicitud,
  registrarSolicitud,
} from "../componentes/citas.js";


function opciones(select, valores, inicial) {
  select.replaceChildren(
    new Option(inicial, ""),
    ...valores.map(([id, nombre]) => new Option(nombre, id)),
  );
}





export class VistaCitas {
  constructor(estado) {
    this.estado = estado;
    this.titulo = "Citas";
  }
  render(contexto = {}) {
    const nodo = plantilla("plantilla-citas");
    const form = nodo.querySelector("#form-cita");
    const campos = form.elements;
    const aviso = nodo.querySelector("[data-aviso-cita]");
    const referencia = nodo.querySelector("[data-contexto-cita]");
    const agenda = nodo.querySelector("[data-agenda-estado]");
    const horarios = nodo.querySelector("[data-horarios]");
    const resumen = nodo.querySelector("[data-resumen-cita]");
    const estado = this.estado;
    const casa = () => estado.casaDeModas;
    const contacto = () =>
      casa()
        .listar("clientes")
        .find((c) => c.correo === campos.correo.value.trim().toLowerCase());
    const cotizaciones = () =>
      contacto()?.id === estado.perfilActivo
        ? casa().registrosDe("cotizaciones", estado.perfilActivo)
        : [];
    const prendas = () => catalogoActivo(casa()).prendas;
    
    const actualizarReferencias = () => {
      const p = campos.prendaId.value,
        c = campos.cotizacionId.value;
      opciones(
        campos.prendaId,
        prendas()
          .filter((x) => x.division === campos.division.value)
          .map((x) => [x.id, `${x.nombre} · ${x.codigo}`]),
        "Sin diseño",
      );
      opciones(
        campos.cotizacionId,
        cotizaciones()
          .filter((x) => divisionCotizacion(x) === campos.division.value)
          .map((x) => [x.id, `${x.id} · ${moneda(x.totalMXN)}`]),
        "Sin cotización",
      );
      if ([...campos.prendaId.options].some((o) => o.value === p))
        campos.prendaId.value = p;
      if ([...campos.cotizacionId.options].some((o) => o.value === c))
        campos.cotizacionId.value = c;
    };
    
    const actualizarHorarios = () => {
      const anterior = campos.hora.value;
      let lista = [];
      try {
        lista = horariosCita(casa(), campos.fecha.value);
      } catch {
        
      }
      opciones(
        campos.hora,
        lista.map((h) => [h.hora, `${h.hora} · ${h.motivo}`]),
        "Selecciona un horario",
      );
      horarios.replaceChildren();
      lista.forEach((h, i) => {
        campos.hora.options[i + 1].disabled = !h.disponible;
        const b = boton(`${h.hora} · ${h.motivo}`, () => {
          campos.hora.value = h.hora;
          marcarHora();
        });
        b.disabled = !h.disponible;
        b.dataset.hora = h.hora;
        horarios.append(b);
      });
      if (lista.some((h) => h.hora === anterior && h.disponible))
        campos.hora.value = anterior;
      campos.hora.disabled = !lista.some((h) => h.disponible);
      agenda.textContent = !campos.fecha.value
        ? "Selecciona una fecha para consultar los horarios."
        : lista.length
          ? `${lista.filter((h) => h.disponible).length} horarios disponibles.`
          : "No hay atención en esta fecha. Elige un día futuro de lunes a sábado.";
      marcarHora();
    };
    const marcarHora = () => {
      for (const b of horarios.querySelectorAll("button"))
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.hora === campos.hora.value),
        );
    };
    
    const iniciar = () => {
      form.reset();
      aviso.textContent = "";
      referencia.hidden = true;
      referencia.replaceChildren();
      const cliente = casa().buscar("clientes", estado.perfilActivo);
      campos.nombre.value = cliente?.nombre || "";
      campos.correo.value = cliente?.correo || "";
      campos.telefono.value = cliente?.telefono || "";
      opciones(
        campos.servicio,
        SERVICIOS.map((v) => [v, v]),
        "Selecciona un servicio",
      );
      opciones(
        campos.division,
        DIVISIONES.map((v) => [v, nombreDivision(v)]),
        "Selecciona una división",
      );
      campos.fecha.min = hoy();
      actualizarReferencias();
      actualizarHorarios();
    };
    iniciar();
    
    const cot =
      contexto.cotizacionId &&
      cotizaciones().find((c) => c.id === contexto.cotizacionId);
    const prenda = contexto.id && prendas().find((p) => p.id === contexto.id);
    if (cot || prenda) {
      campos.division.value = cot ? divisionCotizacion(cot) : prenda.division;
      campos.servicio.value = cot ? "Consulta de diseño" : "Prueba";
      actualizarReferencias();
      if (cot) campos.cotizacionId.value = cot.id;
      else campos.prendaId.value = prenda.id;
      referencia.hidden = false;
      referencia.textContent = cot
        ? `Cotización seleccionada: ${cot.id} · ${moneda(cot.totalMXN)}.`
        : `Diseño seleccionado: ${prenda.nombre} (${prenda.codigo}).`;
      if (prenda && !cot) {
        const b = botonVista("Volver al diseño", "prenda-detalle", {
          id: prenda.id,
          origen: origenPrenda(contexto.origen),
          coleccionId: prenda.coleccionId,
          conservar: "true",
        });
        if (contexto.editorialId) b.dataset.editorialId = contexto.editorialId;
        referencia.append(" ", b);
      }
    } else if (contexto.id || contexto.cotizacionId) {
      referencia.hidden = false;
      referencia.textContent =
        "La referencia solicitada no está disponible para el cliente activo.";
    }
    campos.division.addEventListener("change", actualizarReferencias);
    campos.correo.addEventListener("input", actualizarReferencias);
    campos.prendaId.addEventListener("change", () => {
      if (campos.prendaId.value) campos.cotizacionId.value = "";
    });
    campos.cotizacionId.addEventListener("change", () => {
      if (campos.cotizacionId.value) campos.prendaId.value = "";
    });
    campos.fecha.addEventListener("change", actualizarHorarios);
    campos.hora.addEventListener("change", marcarHora);
    nodo.querySelector("[data-limpiar-cita]").addEventListener("click", () => {
      if (window.confirm("¿Limpiar la solicitud sin guardar?")) {
        iniciar();
        resumen.hidden = true;
      }
    });
    
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      aviso.textContent = "";
      const datos = Object.fromEntries(new FormData(form));
      try {
        const { existente, diferente } = clienteDeSolicitud(casa(), datos);
        if (
          existente &&
          (diferente || existente.id !== estado.perfilActivo) &&
          !window.confirm(
            `Se utilizará el perfil existente de ${existente.nombre}, sin sobrescribir sus datos. ¿Continuar?`,
          )
        )
          return;
        if (
          !existente &&
          !window.confirm(
            "¿Crear un perfil para esta solicitud?",
          )
        )
          return;
        const cita = estado.operar((c) => registrarSolicitud(c, datos), true);
        document.dispatchEvent(new Event("velmora:perfil"));
        iniciar();
        resumen.replaceChildren();
        resumen.hidden = false;
        for (const texto of [
          "Solicitud registrada · Pendiente",
          `${cita.id} · ${cita.fecha} · ${cita.hora}`,
          `${cita.servicio} · ${nombreDivision(cita.division)}`,
          "Solicitud local, no cita real confirmada.",
          estado.estadoGuardado,
        ])
          resumen.append(elemento("p", texto));
        resumen.append(
          botonVista("Ver mis citas", "perfil", { seccion: "citas" }, true),
        );
        aviso.textContent = "Solicitud registrada. " + estado.estadoGuardado;
      } catch (error) {
        aviso.textContent = error.message;
        actualizarHorarios();
      }
    });
    if (!estado.datosListos) {
      for (const el of form.elements) el.disabled = true;
      aviso.textContent = estado.estadoGuardado;
    }
    return nodo;
  }
}
