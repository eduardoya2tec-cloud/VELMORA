

export const DIVISIONES = ["Gala", "Novia", "XV"];
export const DISPONIBILIDADES = ["Sobre pedido", "Disponible"];

export const copia = (valor) => JSON.parse(JSON.stringify(valor));

export function exigir(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje);
}
export function texto(valor, campo, maximo = 100, opcional = false) {
  if (opcional && (valor === undefined || valor === null || valor === ""))
    return "";
  exigir(
    typeof valor === "string" &&
      valor.trim().length > 0 &&
      valor.trim().length <= maximo,
    `${campo}: texto obligatorio de máximo ${maximo} caracteres.`,
  );
  return valor.trim();
}
export function id(valor, campo = "ID") {
  return texto(valor, campo);
}
export function referencia(valor) {
  return valor == null || valor === "" ? null : id(valor);
}
export function opcion(valor, opciones, campo) {
  exigir(opciones.includes(valor), `${campo}: opción no válida.`);
  return valor;
}
export function numero(valor, campo, min = 0, max = Infinity) {
  exigir(
    typeof valor === "number" &&
      Number.isFinite(valor) &&
      valor >= min &&
      valor <= max,
    `${campo}: número fuera de rango.`,
  );
  return valor;
}
export function precio(valor) {
  numero(valor, "Precio", 0);
  exigir(valor > 0, "El precio debe ser mayor a cero.");
  return valor;
}
export function booleano(valor, campo) {
  exigir(typeof valor === "boolean", `${campo}: se requiere un booleano.`);
  return valor;
}
export function fecha(valor) {
  exigir(
    typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor),
    "Fecha: formato YYYY-MM-DD requerido.",
  );
  const d = new Date(`${valor}T00:00:00Z`);
  exigir(
    !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor,
    "Fecha inválida.",
  );
  return valor;
}

export function hoy(ahora = new Date()) {
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
}
export function correo(valor) {
  const email = texto(valor, "Correo", 254).toLowerCase();
  exigir(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Correo inválido.");
  return email;
}
export function lista(valor, campo, minimo = 0) {
  exigir(
    Array.isArray(valor) && valor.length >= minimo,
    `${campo}: se requieren al menos ${minimo} elementos.`,
  );
  const items = valor.map((v) => texto(v, campo, 500));
  exigir(
    new Set(items).size === items.length,
    `${campo}: no se permiten duplicados.`,
  );
  return items;
}
export function imagen(valor) {
  const ruta = texto(valor, "Imagen", 500);
  exigir(
    /^recursos\/imagenes\/[\w./-]+\.(svg|png|jpe?g|webp|avif)$/i.test(ruta) &&
      !ruta.includes(".."),
    "La imagen debe usar una ruta local autorizada.",
  );
  return ruta;
}
export function imagenes(valor, minimo = 1) {
  return lista(valor, "Imágenes", minimo).map(imagen);
}
export function fechaHora(fechaCita, hora) {
  return new Date(`${fecha(fechaCita)}T${hora}:00`);
}

export function nuevoId(prefijo) {
  return `${prefijo}-${crypto.randomUUID()}`;
}
