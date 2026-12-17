import { plantilla } from "./dom.js";



export const montoMXN = (valor) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(valor);
export const moneda = (valor) => montoMXN(valor) + " MXN";
export const nombreDivision = (division) =>
  ({ Gala: "Gala", Novia: "Novias", XV: "Quinceañeras" })[division] || division;

export const normalizar = (valor) =>
  String(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export const compararNombre = (a, b) =>
  a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" });

export function catalogoActivo(casa) {
  const colecciones = casa.listar("colecciones").filter((c) => c.activo);
  const ids = new Set(colecciones.map((c) => c.id));
  const prendas = casa
    .listar("prendas")
    .filter((p) => p.activo && ids.has(p.coleccionId));
  return { colecciones, prendas };
}
export function filtrarColecciones(colecciones, filtros) {
  return colecciones
    .filter(
      (c) =>
        normalizar(c.nombre).includes(normalizar(filtros.busqueda || "")) &&
        (!filtros.division || c.division === filtros.division) &&
        (!filtros.temporada || c.temporada === filtros.temporada) &&
        (!filtros.anio || String(c.anio) === String(filtros.anio)),
    )
    .sort((a, b) =>
      filtros.orden === "anio"
        ? b.anio - a.anio || compararNombre(a, b)
        : compararNombre(a, b),
    );
}

export function destacadosPorDivision(prendas) {
  return ["Gala", "Novia", "XV"]
    .map((d) => prendas.find((p) => p.division === d))
    .filter(Boolean);
}
export function textoEn(nodo, selector, texto) {
  nodo.querySelector(selector).textContent = texto;
}
export function imagenEn(nodo, selector, ruta, alt) {
  const imagen = nodo.querySelector(selector);
  imagen.src = ruta;
  imagen.alt = alt;
}
export function tarjetaColeccion(coleccion, cantidad) {
  const nodo = plantilla("plantilla-tarjeta-coleccion");
  imagenEn(
    nodo,
    "[data-imagen]",
    coleccion.imagen,
    "Diseño representativo de " + coleccion.nombre,
  );
  textoEn(nodo, "[data-division]", nombreDivision(coleccion.division));
  textoEn(nodo, "[data-nombre]", coleccion.nombre);
  textoEn(
    nodo,
    "[data-temporada]",
    `${coleccion.temporada} · ${coleccion.anio}`,
  );
  textoEn(
    nodo,
    "[data-cantidad]",
    `${cantidad} ${cantidad === 1 ? "diseño activo" : "diseños activos"}`,
  );
  const boton = nodo.querySelector("button");
  boton.dataset.id = coleccion.id;
  boton.setAttribute("aria-label", "Ver colección " + coleccion.nombre);
  return nodo;
}

export function tarjetaPrenda(
  prenda,
  coleccion,
  origen = "inicio",
  estado = null,
  alCambiarFavorito = null,
) {
  const nodo = plantilla("plantilla-tarjeta-prenda");
  imagenEn(
    nodo,
    "[data-imagen]",
    prenda.imagenes[0],
    `Vista frontal de ${prenda.nombre}`,
  );
  textoEn(
    nodo,
    "[data-division]",
    `${nombreDivision(prenda.division)} · ${prenda.codigo}`,
  );
  textoEn(nodo, "[data-nombre]", prenda.nombre);
  textoEn(nodo, "[data-categoria]", prenda.categoria);
  textoEn(nodo, "[data-coleccion]", coleccion?.nombre || "");
  textoEn(
    nodo,
    "[data-caracteristicas]",
    `${prenda.material} · ${prenda.color} · ${prenda.silueta}`,
  );
  if (prenda.tematica) {
    textoEn(nodo, "[data-tematica]", prenda.tematica);
    nodo.querySelector("[data-tematica]").hidden = false;
  }
  textoEn(nodo, "[data-precio]", moneda(prenda.precioBase));
  textoEn(nodo, "[data-disponibilidad]", prenda.disponibilidad);
  const boton = nodo.querySelector("button");
  boton.dataset.id = prenda.id;
  boton.dataset.origen = origen;
  boton.dataset.coleccionId = prenda.coleccionId;
  boton.setAttribute("aria-label", "Ver diseño " + prenda.nombre);
  if (estado) {
    const favorito = document.createElement("button");
    favorito.type = "button";
    favorito.className = "boton-secundario favorito-tarjeta";
    boton.after(favorito);
    conectarFavorito(favorito, prenda, estado, alCambiarFavorito);
  }
  return nodo;
}


export function rangoValido(filtros) {
  const { minimo = "", maximo = "" } = filtros;
  const valido = (v) =>
    v === "" || (Number.isFinite(Number(v)) && Number(v) >= 0);
  return (
    valido(minimo) &&
    valido(maximo) &&
    (minimo === "" || maximo === "" || Number(minimo) <= Number(maximo))
  );
}

const vacio = (v) => v == null || v === "";

export function filtrarPrendas(prendas, filtros = {}) {
  if (!rangoValido(filtros)) return [];
  const busqueda = normalizar(filtros.busqueda || "");
  const campos = [
    "categoria",
    "material",
    "color",
    "silueta",
    "tematica",
    "coleccionId",
  ];
  const visibles = prendas.filter(
    (p) =>
      (normalizar(p.nombre).includes(busqueda) ||
        normalizar(p.codigo).includes(busqueda)) &&
      campos.every((c) => !filtros[c] || p[c] === filtros[c]) &&
      (vacio(filtros.minimo) || p.precioBase >= Number(filtros.minimo)) &&
      (vacio(filtros.maximo) || p.precioBase <= Number(filtros.maximo)),
  );
  return visibles.sort((a, b) => {
    switch (filtros.orden) {
      case "precio-asc":
        return a.precioBase - b.precioBase || compararNombre(a, b);
      case "precio-desc":
        return b.precioBase - a.precioBase || compararNombre(a, b);
      case "nombre-desc":
        return compararNombre(b, a);
      default:
        return compararNombre(a, b);
    }
  });
}


const ORIGENES = [
  "inicio",
  "coleccion-detalle",
  "gala",
  "novias",
  "quinceaneras",
  "perfil",
  "advisor",
  "tecnicas-detalle",
  "pasarelas-detalle",
  "revista-detalle",
];
export const origenPrenda = (origen) => (ORIGENES.includes(origen) ? origen : "inicio");


export function conectarFavorito(boton, prenda, estado, alCambiar = null) {
  const aviso = document.createElement("p");
  aviso.className = "estado-favorito";
  aviso.setAttribute("role", "status");
  boton.after(aviso);
  const guardado = () =>
    estado.casaDeModas
      .favoritosDe(estado.perfilActivo)
      .some((p) => p.id === prenda.id);
  const actualizar = () => {
    boton.disabled = !estado.datosListos || !estado.perfilActivo;
    const activo = guardado();
    boton.setAttribute("aria-pressed", String(activo));
    boton.textContent = activo ? "Quitar favorito" : "Guardar favorito";
    boton.setAttribute("aria-label", `${boton.textContent}: ${prenda.nombre}`);
    if (!estado.perfilActivo) aviso.textContent = "No hay perfil activo.";
  };
  boton.addEventListener("click", () => {
    try {
      const quitar = guardado();
      estado.operar((casa) =>
        quitar
          ? casa.quitarFavorito(estado.perfilActivo, prenda.id)
          : casa.agregarFavorito(estado.perfilActivo, prenda.id),
      );
      actualizar();
      const cliente = estado.casaDeModas.buscar(
        "clientes",
        estado.perfilActivo,
      );
      aviso.textContent = `${quitar ? "Favorito eliminado" : "Favorito guardado"} · ${cliente.nombre}. ${estado.estadoGuardado}`;
      document.dispatchEvent(new Event("velmora:perfil"));
      alCambiar?.(aviso.textContent);
    } catch (error) {
      aviso.textContent = error.message;
    }
  });
  actualizar();
}
