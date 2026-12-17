import { exigir, fecha, numero } from "./validaciones.js";


export const MONEDAS = ["USD", "EUR"];
export const FUENTE_MONEDA = "Frankfurter v2";


export function validarTasa(d, moneda) {
  exigir(
    MONEDAS.includes(moneda) && d?.base === "MXN" && d?.moneda === moneda && d.fuente === FUENTE_MONEDA,
    "Moneda o fuente inválida.",
  );
  numero(d.tasa, "Tasa", Number.MIN_VALUE);
  fecha(d.fecha);
  exigir(
    typeof d.consulta === "string" && Number.isFinite(Date.parse(d.consulta)),
    "Fecha de consulta inválida.",
  );
  exigir(d.fecha <= d.consulta.slice(0, 10), "Fecha de referencia futura.");
  return { base: "MXN", moneda, tasa: d.tasa, fecha: d.fecha, consulta: d.consulta, fuente: FUENTE_MONEDA };
}


export function crearConversion(tasa, totalMXN, respaldo = false) {
  const d = validarTasa(tasa, tasa?.moneda);
  numero(totalMXN, "Total MXN", 0.01);
  const resultado = Math.round(totalMXN * d.tasa * 100) / 100;
  numero(resultado, "Conversión");
  return { ...d, totalMXN, resultado, respaldo: Boolean(respaldo) };
}


export function validarConversion(d, totalMXN) {
  if (d == null) return null;
  const c = crearConversion(d, totalMXN, d.respaldo);
  exigir(
    d.totalMXN === totalMXN && d.resultado === c.resultado && typeof d.respaldo === "boolean",
    "Conversión incompatible con el total de la cotización.",
  );
  return c;
}


export function textoConversion(d) {
  const cantidad = d.resultado.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const consulta = new Date(d.consulta).toLocaleString("es-MX");
  const dias = Math.max(0, Math.floor((Date.now() - Date.parse(d.consulta)) / 86400000));
  const origen = d.respaldo
    ? `Respaldo de consulta anterior (${dias} días desde la consulta)`
    : "Tasa consultada al convertir";
  return `${cantidad} ${d.moneda} · 1 MXN = ${d.tasa} ${d.moneda} · Referencia: ${d.fecha} · ${d.fuente} · Consulta: ${consulta} · ${origen}`;
}
