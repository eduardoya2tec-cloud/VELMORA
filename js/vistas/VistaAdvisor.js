import {
  plantilla,
  elemento,
  botonVista,
  agregarOpciones,
  opcionesUnicas,
  avisoCarga,
} from "../componentes/dom.js";
import { recomendar, criteriosAdvisor } from "../modelo/Advisor.js";
import {
  catalogoActivo,
  tarjetaPrenda,
  moneda,
} from "../componentes/catalogo.js";

const inicial = () => ({
  division: "Gala",
  presupuesto: "",
  color: "",
  silueta: "",
  material: "",
  categoria: "",
  tematica: "",
  disponibilidad: "",
});






export class VistaAdvisor {
  constructor(estado) {
    this.estado = estado;
    this.titulo = "Velmora Advisor";
    this.sesiones = new Map();
  }

  render() {
    if (this.revisionDatos !== this.estado.revisionDatos) {
      this.sesiones.clear();
      this.revisionDatos = this.estado.revisionDatos;
    }
    const nodo = plantilla("plantilla-advisor");
    const form = nodo.querySelector("form");
    const listado = nodo.querySelector("[data-advisor-listado]");
    const aviso = nodo.querySelector("[data-advisor-aviso]");
    const cliente = this.estado.casaDeModas.buscar(
      "clientes",
      this.estado.perfilActivo,
    );
    nodo.querySelector("[data-advisor-cliente]").textContent = cliente
      ? `Preferencias de ${cliente.nombre} · sesión actual`
      : "Exploración sin perfil activo";
    const clave = cliente?.id || "visitante";
    const sesion = this.sesiones.get(clave) || {
      preferencias: inicial(),
      enviado: false,
    };
    this.sesiones.set(clave, sesion);
    const { prendas, colecciones } = catalogoActivo(this.estado.casaDeModas);
    const leer = () => Object.fromEntries(new FormData(form));
    const llenar = (preferencias) => {
      const division = form.elements.division.value;
      const candidatos = prendas.filter((p) => p.division === division);
      for (const { campo } of criteriosAdvisor) {
        const select = form.elements[campo];
        select.replaceChildren(new Option("Sin preferencia", ""));
        const valores = opcionesUnicas(candidatos, campo).sort((a, b) =>
          a.localeCompare(b, "es"),
        );
        agregarOpciones(select, valores);
        select.value = valores.includes(preferencias[campo])
          ? preferencias[campo]
          : "";
        if (campo === "tematica") {
          select.disabled = division !== "XV";
          select.closest("div").hidden = select.disabled;
        }
      }
    };
    const mostrar = () => {
      listado.replaceChildren();
      if (!this.estado.datosListos) {
        aviso.textContent = avisoCarga(this.estado, "Cargando catálogo…");
        return;
      }
      if (!sesion.enviado) {
        aviso.textContent =
          "Indica tu presupuesto y selecciona tus preferencias para descubrir tus diseños.";
        return;
      }
      let resultados;
      try {
        resultados = recomendar(this.estado.casaDeModas, sesion.preferencias);
      } catch (error) {
        aviso.textContent = error.message;
        return;
      }
      aviso.textContent = resultados.length
        ? `${resultados.length} diseños dentro de tu presupuesto, ordenados por compatibilidad. El porcentaje mide coincidencias con tus preferencias, no calidad ni probabilidad.`
        : "No hay diseños activos en esta división dentro de tu presupuesto. Puedes ajustar el presupuesto o elegir otra división.";
      for (const r of resultados) {
        const p = r.prenda;
        const tarjeta = tarjetaPrenda(
          p,
          colecciones.find((c) => c.id === p.coleccionId),
          "advisor",
          this.estado,
        );
        const info = plantilla("plantilla-advisor-puntuacion");
        info.querySelector("[data-porcentaje]").textContent =
          `${r.porcentaje}%`;
        const barra = info.querySelector("progress");
        barra.value = r.porcentaje;
        barra.setAttribute(
          "aria-label",
          `Compatibilidad de ${p.nombre}: ${r.porcentaje}%`,
        );
        info.querySelector("[data-margen]").textContent =
          `Dentro del presupuesto · margen ${moneda(r.margen)}`;
        info.querySelector("[data-puntos]").textContent = r.pesoTotal
          ? `${r.puntos} de ${r.pesoTotal} puntos de preferencias`
          : "Solo requisitos básicos; sin preferencias adicionales.";
        const razones = info.querySelector("ul");
        for (const d of r.detalle) {
          const texto = d.coincide
            ? `${d.etiqueta}: coincide (${d.real}) · +${d.peso}`
            : `${d.etiqueta}: ${d.real || "No indicado"}; buscas ${d.deseado} · 0/${d.peso}`;
          razones.append(elemento("li", texto));
        }
        if (!r.detalle.length) info.querySelector("details").hidden = true;
        const contenido = tarjeta.querySelector(".tarjeta-catalogo-texto");
        contenido.prepend(info);
        for (const [vista, texto] of [
          ["atelier", "Personalizar"],
          ["citas", "Solicitar cita"],
        ]) {
          const boton = botonVista(texto, vista, {
            id: p.id,
            origen: "advisor",
            coleccionId: p.coleccionId,
          });
          boton.classList.add("advisor-accion");
          contenido.append(boton);
        }
        listado.append(tarjeta);
      }
    };
    form.elements.division.value = sesion.preferencias.division;
    form.elements.presupuesto.value = sesion.preferencias.presupuesto;
    llenar(sesion.preferencias);
    sesion.preferencias = leer();
    form.addEventListener("input", () => {
      if (form.elements.division.value !== sesion.preferencias.division)
        llenar({});
      sesion.preferencias = leer();
      sesion.enviado = false;
      mostrar();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sesion.preferencias = leer();
      sesion.enviado = true;
      mostrar();
    });
    nodo
      .querySelector("[data-advisor-limpiar]")
      .addEventListener("click", () => {
        sesion.preferencias = inicial();
        sesion.enviado = false;
        form.elements.division.value = sesion.preferencias.division;
        form.elements.presupuesto.value = "";
        llenar({});
        mostrar();
        form.elements.division.focus();
      });
    form.querySelector("[type=submit]").disabled = !this.estado.datosListos;
    mostrar();
    return nodo;
  }
}
