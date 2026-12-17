import {
  plantilla,
  elemento,
  botonVista,
  mostrarPares,
} from "../componentes/dom.js";
import { ConversionMoneda } from "../componentes/ConversionMoneda.js";
import { nuevoId } from "../modelo/validaciones.js";
import {
  BASES,
  TEJIDOS,
  EXTRAS,
  COLORES,
  ESCOTES,
  SOLAPAS,
  MANGAS,
  SUPLEMENTO_A_MEDIDA,
} from "../modelo/Configuracion.js";
import {
  PASOS,
  siluetas,
  complementos,
  nuevoBorrador,
  cambiarTipo,
  duplicarBorrador,
  configuracionValida,
  guardarCotizacion,
  estimacion,
} from "../componentes/atelier.js";
import { actualizarBoceto } from "../componentes/bocetoAtelier.js";
import { catalogoActivo, moneda } from "../componentes/catalogo.js";









export class VistaAtelier {
  constructor(estado) {
    this.estado = estado;
    this.titulo = "Atelier";
    this.borradores = new Map();
    this.actual = null;
  }
  unmount() {
    this.conversor?.destruir();
    this.conversor = null;
  }
  
  antesDeSalir() {
    if (this.actual?.sucio) {
      if (
        !window.confirm(
          "Hay cambios sin guardar. Aceptar: conservar el borrador durante esta sesión. Cancelar: descartarlo y salir.",
        )
      )
        this.borradores.delete(this.estado.perfilActivo);
    }
    return true;
  }
  render(contexto = {}) {
    
    if (this.revisionDatos !== this.estado.revisionDatos) {
      this.borradores.clear();
      this.actual = null;
      this.revisionDatos = this.estado.revisionDatos;
    }
    const nodo = plantilla("plantilla-atelier");
    const q = (s) => nodo.querySelector(s);

    const baseTitulo = q("[data-base-atelier]"),
      clienteTexto = q("[data-cliente-atelier]"),
      aviso = q("[data-aviso-atelier]"),
      error = q("[data-error-atelier]");
    const pasos = q(".atelier-pasos"),
      campos = q("[data-campos-atelier]"),
      titulo = q("#atelier-titulo-paso"),
      numero = q("[data-paso-numero]");
    const form = q("[data-form-atelier]"),
      anterior = q("[data-anterior-atelier]"),
      siguiente = q("[data-siguiente-atelier]"),
      acciones = q("[data-acciones-atelier]"),
      reiniciar = q("[data-reiniciar]");
    const rapido = q("[data-total-rapido]"),
      preview = q(".atelier-preview");
    q("[data-ver-boceto]").addEventListener("click", () => {
      preview.focus({ preventScroll: true });
      preview.scrollIntoView({ block: "start" });
    });
    const svg = q(".atelier-svg"),
      resumen = q("[data-resumen-boceto]"),
      desglose = q("[data-desglose-atelier]"),
      total = q("[data-total-atelier]");
    const clienteId = this.estado.perfilActivo;
    const cliente = this.estado.casaDeModas.buscar("clientes", clienteId);
    const buscarPrenda = (id) =>
      catalogoActivo(this.estado.casaDeModas).prendas.find(
        (p) => p.id === id,
      ) || null;
    clienteTexto.textContent = cliente
      ? `Perfil activo: ${cliente.nombre}`
      : "Sin perfil activo";
    if (!this.estado.datosListos || !cliente) {
      this.actual = null;
      baseTitulo.textContent = "Selecciona un perfil";
      aviso.textContent = this.estado.datosListos
        ? "Necesitas seleccionar un perfil para guardar tus cotizaciones."
        : this.estado.estadoGuardado;
      form.hidden = true;
      q(".api-conversion").hidden = true;
      reiniciar.disabled = true;
      q(".atelier-precio-rapido").hidden = true;
      acciones.append(botonVista("Mi perfil", "perfil"));
      return nodo;
    }
    
    let sesion = this.borradores.get(clienteId);
    let mensaje = "";
    const prendaInicial = contexto.id ? buscarPrenda(contexto.id) : null;
    const solicitud = Boolean(
      (contexto.id || contexto.cotizacionId) &&
      (!contexto.conservar || !sesion),
    );
    if (
      !sesion ||
      (solicitud &&
        (!sesion.sucio ||
          window.confirm(
            "¿Reemplazar el borrador actual por el diseño seleccionado?",
          )))
    ) {
      try {
        if (solicitud && contexto.id && !prendaInicial)
          throw new Error(
            "El diseño seleccionado ya no está disponible. Puedes iniciar desde cero.",
          );
        const d =
          solicitud && contexto.cotizacionId
            ? duplicarBorrador(
                this.estado.casaDeModas,
                clienteId,
                contexto.cotizacionId,
              )
            : nuevoBorrador(solicitud ? prendaInicial : null);
        sesion = { d, paso: 0, sucio: solicitud, guardada: null };
        if (contexto.cotizacionId && solicitud)
          mensaje =
            "Copia independiente de la cotización. Se recalculará con las tarifas vigentes.";
      } catch (e) {
        mensaje = e.message;
        sesion = sesion || {
          d: nuevoBorrador(),
          paso: 0,
          sucio: false,
          guardada: null,
        };
      }
      this.borradores.set(clienteId, sesion);
    }
    if (
      sesion.guardada &&
      !this.estado.casaDeModas.buscar("cotizaciones", sesion.guardada)
    )
      sesion.guardada = null;
    this.actual = sesion;
    const conversionPrevia = sesion.conversion;
    const conversor = new ConversionMoneda(q(".api-conversion"), (c) => {
      sesion.conversion = c;
    });
    this.conversor = conversor;
    aviso.textContent = mensaje;
    const prenda = () => buscarPrenda(sesion.d.prendaId);
    
    const editar = () => {
      if (sesion.guardada) {
        sesion.d.id = nuevoId("CONF");
        sesion.guardada = null;
        conversor.invalidar();
        conversor.select.disabled = false;
      }
      sesion.sucio = true;
      error.textContent = "";
    };
    
    const actualizarPrecio = () => {
      const d = sesion.d;
      actualizarBoceto(svg, d);
      resumen.textContent = `${d.tipo} · ${d.silueta} · ${d.color} · ${d.tejido}`;
      baseTitulo.textContent = d.prendaId
        ? prenda()?.nombre || "Diseño base no disponible"
        : "Diseño desde cero";
      try {
        const x = estimacion(d, prenda());
        mostrarPares(desglose, [
          ["Precio base", moneda(x.base)],
          [
            "Tejido" + (d.prendaId && x.tejido === 0 ? " (incluido)" : ""),
            moneda(x.tejido),
          ],
          ...d.detalles.map((e) => [
            e + (prenda()?.incluidos.includes(e) ? " (incluido)" : ""),
            moneda(x.extras.find((v) => v.nombre === e)?.importe || 0),
          ]),
          ["Confección", moneda(x.confeccion)],
        ]);
        total.textContent = moneda(x.totalMXN);
        rapido.textContent = total.textContent;
        conversor.actualizarTotal(x.totalMXN);
      } catch (e) {
        mostrarPares(desglose, [["Estimación", e.message]]);
        total.textContent = "—";
        rapido.textContent = "—";
        conversor.actualizarTotal(null);
      }
      conversor.select.disabled = Boolean(sesion.guardada);
      if (sesion.guardada) {
        conversor.boton.disabled = true;
        conversor.respaldo.hidden = true;
      }
    };
    
    
    const seleccionar = (
      clave,
      etiqueta,
      opciones,
      alCambiar,
      bloqueado = false,
    ) => {
      const grupo = elemento("div", undefined, "atelier-campo");
      const label = elemento("label", etiqueta);
      const select = elemento("select");
      select.id = "atelier-" + clave;
      label.htmlFor = select.id;
      for (const v of opciones) {
        const op = elemento("option", typeof v === "string" ? v : v.etiqueta);
        op.value = typeof v === "string" ? v : v.valor;
        select.append(op);
      }
      select.value = sesion.d[clave];
      select.disabled = bloqueado;
      select.required = true;
      if (!select.value && !bloqueado) {
        const op = elemento("option", "Selecciona una opción");
        op.value = "";
        op.disabled = true;
        select.prepend(op);
        select.value = "";
      }
      select.addEventListener("change", () => {
        editar();
        if (alCambiar) alCambiar(select.value);
        else sesion.d[clave] = select.value;
        actualizarPrecio();
      });
      grupo.append(label, select);
      campos.append(grupo);
      return select;
    };
    const validarPaso = () => {
      if (!form.checkValidity()) {
        form.reportValidity();
        throw new Error("Completa los campos del paso con valores válidos.");
      }
      if (sesion.paso >= 5) configuracionValida(sesion.d, prenda());
      else estimacion(sesion.d, prenda());
    };
    
    const pintar = (enfocar = false) => {
      const d = sesion.d;
      pasos.replaceChildren();
      campos.replaceChildren();
      acciones.replaceChildren();
      error.textContent = "";
      PASOS.forEach((p, i) => {
        const li = elemento("li", `${i + 1}. ${p}`);
        if (i === sesion.paso) li.setAttribute("aria-current", "step");
        if (i < sesion.paso) li.classList.add("completo");
        pasos.append(li);
      });
      numero.textContent = `Paso ${sesion.paso + 1} de ${PASOS.length}`;
      titulo.textContent = PASOS[sesion.paso];
      anterior.disabled = sesion.paso === 0;
      siguiente.textContent =
        sesion.paso === 6 ? "Guardar cotización" : "Siguiente";
      siguiente.disabled = sesion.paso === 6 && Boolean(sesion.guardada);
      switch (sesion.paso) {
        case 0: 
          seleccionar(
            "tipo",
            "Tipo de prenda",
            Object.entries(BASES).map(([valor, importe]) => ({
              valor,
              etiqueta: `${valor} · ${moneda(d.prendaId ? prenda()?.precioBase || importe : importe)}`,
            })),
            (valor) => {
              const retirados = cambiarTipo(d, valor);
              aviso.textContent = retirados.length
                ? "Se retiraron complementos incompatibles: " +
                  retirados.join(", ")
                : "";
            },
            Boolean(d.prendaId),
          );
          campos.append(
            elemento(
              "p",
              d.prendaId
                ? "El tipo del diseño base está fijo. Reinicia desde cero para cambiarlo."
                : "Elige el tipo de prenda que deseas confeccionar.",
              "nota-prototipo",
            ),
          );
          break;
        case 1: 
          seleccionar("silueta", "Silueta", siluetas(d.tipo));
          if (d.tipo === "Traje") seleccionar("solapa", "Solapa", SOLAPAS);
          else seleccionar("escote", "Escote", ESCOTES);
          seleccionar("mangas", "Mangas", MANGAS);
          break;
        case 2: 
          seleccionar(
            "tejido",
            "Tejido",
            Object.entries(TEJIDOS).map(([valor, importe]) => ({
              valor,
              etiqueta: `${valor} · ${d.prendaId && prenda()?.material === valor ? "Incluido" : moneda(importe)}`,
            })),
          );
          break;
        case 3: 
          seleccionar("color", "Color", COLORES);
          break;
        case 4: { 
          const lista = elemento("div", undefined, "atelier-opciones");
          for (const e of complementos(d.tipo, prenda())) {
            const label = elemento("label", undefined, "atelier-opcion"),
              input = elemento("input");
            input.type = "checkbox";
            input.value = e;
            input.checked = d.detalles.includes(e);
            input.id = "atelier-extra-" + e.toLowerCase();
            input.addEventListener("change", () => {
              editar();
              d.detalles = input.checked
                ? [...new Set([...d.detalles, e])]
                : d.detalles.filter((v) => v !== e);
              actualizarPrecio();
            });
            label.append(
              input,
              elemento(
                "span",
                `${e} · ${prenda()?.incluidos.includes(e) ? "Incluido" : moneda(EXTRAS[e])}`,
              ),
            );
            lista.append(label);
          }
          if (!lista.children.length)
            lista.append(elemento("p", "No hay complementos disponibles."));
          campos.append(
            lista,
            elemento(
              "p",
              "Solo se muestran complementos compatibles. Retirar un detalle incluido no reduce el precio base.",
              "nota-prototipo",
            ),
          );
          break;
        }
        case 5: { 
          seleccionar(
            "confeccion",
            "Confección",
            [
              { valor: "Estándar", etiqueta: "Estándar · Sin suplemento" },
              { valor: "A medida", etiqueta: `A medida · ${moneda(SUPLEMENTO_A_MEDIDA)}` },
            ],
            (v) => {
              d.confeccion = v;
              pintar();
              campos.querySelector("#atelier-confeccion").focus();
            },
          );
          if (d.confeccion === "A medida") {
            const medidas = plantilla("plantilla-medidas-atelier");
            for (const input of medidas.querySelectorAll("[data-medida]")) {
              const clave = input.dataset.medida;
              input.value = d.medidas?.[clave] ?? "";
              input.addEventListener("input", () => {
                editar();
                d.medidas = {
                  ...d.medidas,
                  [clave]: input.value === "" ? null : Number(input.value),
                };
              });
            }
            campos.append(medidas);
          }
          break;
        }
        case 6: { 
          const dl = elemento("dl", undefined, "atelier-resumen");
          mostrarPares(dl, [
            ["Tipo", d.tipo],
            ["Silueta", d.silueta],
            ["Tejido", d.tejido],
            ["Color", d.color],
            [
              d.tipo === "Traje" ? "Solapa" : "Escote",
              d.tipo === "Traje" ? d.solapa : d.escote,
            ],
            ["Mangas", d.mangas],
            ["Detalles", d.detalles.join(", ") || "Ninguno"],
            ["Confección", d.confeccion],
            ...(d.confeccion === "A medida"
              ? [
                  [
                    "Medidas registradas",
                    ["pecho", "cintura", "cadera", "estatura"]
                      .map((k) => d.medidas?.[k] ?? "—")
                      .join(" / ") +
                      " cm (pecho / cintura / cadera / estatura)",
                  ],
                ]
              : []),
          ]);
          campos.append(dl);
          if (sesion.guardada) {
            acciones.append(
              botonVista("Ver mis cotizaciones", "perfil", {
                seccion: "cotizaciones",
              }),
              botonVista("Solicitar cita", "citas", {
                cotizacionId: sesion.guardada,
              }),
            );
          } else
            campos.append(
              elemento(
                "p",
                "Guarda la cotización para consultarla en tu perfil o solicitar una cita. No equivale a un pedido confirmado.",
                "nota-prototipo",
              ),
            );
          break;
        }
      }
      actualizarPrecio();
      if (enfocar) titulo.focus();
    };
    anterior.addEventListener("click", () => {
      if (sesion.paso > 0) {
        sesion.paso--;
        pintar(true);
      }
    });
    
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      try {
        validarPaso();
        if (sesion.paso < 6) {
          sesion.paso++;
          pintar(true);
          return;
        }
        if (sesion.guardada) return;
        const cot = this.estado.operar((casa) =>
          guardarCotizacion(
            casa,
            clienteId,
            sesion.d,
            nuevoId("COT"),
            sesion.conversion,
          ),
        );
        sesion.guardada = cot.id;
        sesion.sucio = false;
        conversor.cancelar();
        conversor.respaldo.hidden = true;
        if (!sesion.conversion)
          conversor.estado.textContent = "Cotización guardada sin conversión.";
        aviso.textContent = `Cotización ${cot.id} creada. ${this.estado.estadoGuardado}`;
        pintar(true);
      } catch (e) {
        error.textContent = e.message;
      }
    });
    reiniciar.addEventListener("click", () => {
      if (
        !window.confirm(
          "¿Reiniciar el configurador desde cero? Las cotizaciones guardadas se conservarán.",
        )
      )
        return;
      sesion.d = nuevoBorrador();
      conversor.invalidar();
      sesion.paso = 0;
      sesion.sucio = false;
      sesion.guardada = null;
      conversor.select.disabled = false;
      aviso.textContent = "Nuevo diseño desde cero.";
      pintar(true);
    });
    pintar();
    conversor.restaurar(conversionPrevia);
    return nodo;
  }
}
