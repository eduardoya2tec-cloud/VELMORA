import { plantilla, elemento } from "./dom.js";
import { CatalogoPaises } from "./CatalogoPaises.js";
import { textoRegistro } from "./adminCampos.js";






export class FormularioAdmin {
  constructor(tipo, casa, registro, alGuardar, alCerrar, soloConsulta = false) {
    this.tipo = tipo;
    this.casa = casa;
    this.registro = registro;
    this.alGuardar = alGuardar;
    this.alCerrar = alCerrar;
    this.soloConsulta = soloConsulta;
    this.campos = new Map();
  }
  destruir() {
    this.catalogoPaises?.destruir();
  }
  render() {
    const form = plantilla("plantilla-formulario-admin").querySelector("form");
    this.form = form;
    form.querySelector("h2").textContent = this.soloConsulta
      ? "Consultar registro"
      : this.registro
        ? "Editar registro"
        : "Nuevo registro";
    const modo = form.querySelector("[data-modo]");
    modo.hidden = !this.registro;
    if (this.registro)
      modo.textContent = `ID: ${this.registro.id} · ${this.soloConsulta ? "Solo lectura" : "Modo edición"}`;
    const grid = form.querySelector(".admin-form-grid");
    grid.append(plantilla("plantilla-campos-" + this.tipo));
    for (const envoltura of grid.querySelectorAll("[data-campo-admin]"))
      this.prepararCampo(envoltura);
    if (this.tipo === "clientes" && !this.soloConsulta) {
      const pais = this.campos.get("pais");
      this.catalogoPaises = new CatalogoPaises(pais.control, pais.envoltura);
    }
    if (this.tipo === "prendas") {
      const ayuda = elemento("details", "", "admin-referencias");
      ayuda.append(
        elemento("summary", "Consultar ejemplos de rutas de imágenes"),
      );
      ayuda.append(
        elemento(
          "p",
          this.casa
            .listar("prendas")
            .slice(0, 4)
            .flatMap((p) => p.imagenes)
            .join("\n"),
        ),
      );
      grid.after(ayuda);
      this.campos
        .get("division")
        .control.addEventListener("change", () => this.actualizarDivision());
      this.actualizarDivision(this.registro?.coleccionId);
      if (this.registro) this.campos.get("division").control.disabled = true;
    }
    if (["tecnicas", "eventos", "articulos"].includes(this.tipo)) {
      const detalles = elemento("details", "", "admin-referencias");
      detalles.append(elemento("summary", "Consultar IDs disponibles"));
      detalles.append(
        elemento(
          "p",
          this.casa
            .listar("prendas")
            .map(
              (p) =>
                `${p.id} — ${p.nombre} (${p.coleccionId}${p.activo ? "" : ", inactiva"})`,
            )
            .join("\n"),
        ),
      );
      grid.after(detalles);
    }
    this.mensaje = form.querySelector(".admin-mensaje");
    const guardar = form.querySelector("[data-guardar]");
    const limpiar = form.querySelector("[data-limpiar-admin]");
    const cancelar = form.querySelector("[data-cancelar-admin]");
    if (this.soloConsulta) {
      guardar.remove();
      limpiar.remove();
      cancelar.textContent = "Cerrar consulta";
      for (const control of grid.querySelectorAll("input,select,textarea"))
        control.disabled = true;
    } else limpiar.addEventListener("click", () => this.limpiarCampos());
    cancelar.addEventListener("click", () => this.alCerrar());
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.limpiarErrores();
      const datos = this.leer();
      if (!datos) return;
      try {
        this.alGuardar(datos);
      } catch (error) {
        this.mostrarError(error.message);
      }
    });
    return form;
  }
  limpiarCampos() {
    if (
      this.registro &&
      !confirm("¿Limpiar los campos sin modificar el registro guardado?")
    )
      return;
    for (const { id, tipo, control, checks } of this.campos.values()) {
      if (tipo === "checks") checks.forEach((c) => (c.checked = false));
      else if (tipo === "boolean") control.value = "true";
      else if (tipo === "select") control.selectedIndex = 0;
      else control.value = "";
      if (id === "division" && this.registro)
        control.value = this.registro.division;
    }
    if (this.tipo === "prendas") this.actualizarDivision();
    this.limpiarErrores();
  }
  prepararCampo(envoltura) {
    const { campoAdmin: id, tipo, entidad, division, min } = envoltura.dataset;
    const control = envoltura.querySelector(
      "fieldset, select, textarea, input",
    );
    const checks = [...envoltura.querySelectorAll("input[type=checkbox]")];
    const valor = this.registro?.[id];
    if (entidad)
      for (const r of this.casa.listar(entidad))
        control.append(new Option(`${textoRegistro(r)} (${r.id})`, r.id));
    if (tipo === "checks")
      checks.forEach((c) => (c.checked = (valor || []).includes(c.value)));
    else if (tipo === "boolean") control.value = String(valor ?? true);
    else
      control.value = Array.isArray(valor) ? valor.join("\n") : (valor ?? "");
    const error = envoltura.querySelector(".admin-error");
    this.campos.set(id, {
      id,
      tipo,
      division,
      min: Number(min || 0),
      control,
      checks,
      envoltura,
      error,
    });
  }
  
  actualizarDivision(seleccion) {
    const division = this.campos.get("division").control.value;
    const campo = this.campos.get("coleccionId").control;
    const anterior = seleccion ?? campo.value;
    campo.replaceChildren(new Option("Seleccionar…", ""));
    for (const c of this.casa
      .listar("colecciones")
      .filter((c) => c.division === division))
      campo.append(
        new Option(`${c.nombre}${c.activo ? "" : " (inactiva)"}`, c.id),
      );
    campo.value = anterior;
    for (const {
      division: divisionCampo,
      envoltura,
      control,
    } of this.campos.values())
      if (divisionCampo) {
        envoltura.hidden = divisionCampo !== division;
        control.disabled = envoltura.hidden;
      }
  }
  limpiarErrores() {
    this.mensaje.textContent = "";
    for (const { error, control } of this.campos.values()) {
      error.textContent = "";
      control.removeAttribute("aria-invalid");
    }
  }
  errorCampo(campo, mensaje) {
    campo.error.textContent = mensaje;
    campo.control.setAttribute("aria-invalid", "true");
  }
  
  mostrarError(mensaje) {
    this.mensaje.textContent = mensaje;
    const reglas = [
      [/código/i, "codigo"],
      [/correo/i, "correo"],
      [/precio/i, "precioBase"],
      [/colección/i, "coleccionId"],
      [/imagen/i, "imagenes"],
      [/referencia editorial|diseño de evento|prendas/i, "prendaIds"],
    ];
    const coincidencia = reglas.find(
      ([patron, id]) => patron.test(mensaje) && this.campos.has(id),
    );
    if (coincidencia)
      this.errorCampo(this.campos.get(coincidencia[1]), mensaje);
  }
  
  leer() {
    const datos = {};
    let correcto = true;
    for (const campo of this.campos.values()) {
      const { id, tipo, min, control, checks, envoltura } = campo;
      if (envoltura.hidden) continue;
      let valor = control.value;
      let error = "";
      if (tipo === "checks")
        valor = checks.filter((c) => c.checked).map((c) => c.value);
      else if (tipo === "lista") {
        valor = valor
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        if (valor.length < min)
          error = `Se requieren al menos ${min} elementos.`;
        else if (new Set(valor).size !== valor.length)
          error = "No se permiten elementos duplicados.";
      } else if (tipo === "boolean") valor = valor === "true";
      else if (tipo === "number") {
        valor = control.value === "" ? NaN : Number(valor);
        if (!Number.isFinite(valor) || !control.validity.valid)
          error = "Introduce un número válido dentro del rango.";
      } else {
        valor = valor.trim();
        if (control.required && !valor) error = "Campo obligatorio.";
        else if (!control.validity.valid) error = control.validationMessage;
      }
      if (error) {
        this.errorCampo(campo, error);
        correcto = false;
      }
      datos[id] = valor;
    }
    if (!correcto) {
      this.mensaje.textContent = "Revisa los campos indicados.";
      this.form.querySelector("[aria-invalid=true]")?.focus();
      return null;
    }
    return datos;
  }
}
