import { ApiService } from "./ApiService.js";
const LOCAL = [
  "México",
  "Estados Unidos",
  "Canadá",
  "España",
  "Francia",
  "Italia",
  "Colombia",
  "Argentina",
  "Chile",
  "Perú",
  "Brasil",
  "Guatemala",
  "Costa Rica",
  "Reino Unido",
  "Alemania",
  "Japón",
];
const CLAVE = "velmora-api-paises-v1";
function ordenar(nombres) {
  return [...new Set(nombres)].sort((a, b) => a.localeCompare(b, "es"));
}
export function normalizarPaises(d) {
  if (!Array.isArray(d) || !Array.isArray(d[1]) || Number(d[0]?.pages) !== 1)
    throw new Error("Catálogo de países inválido o incompleto.");
  const traduccion = new Intl.DisplayNames(["es"], {
    type: "region",
    fallback: "none",
  });
  const nombres = [];
  for (const p of d[1]) {
    if (
      !p ||
      typeof p.region?.id !== "string" ||
      typeof p.name !== "string" ||
      !p.name.trim()
    )
      throw new Error("Registro de país inválido.");
    if (p.region.id === "NA" || p.region.value === "Aggregates") continue;
    if (!/^[A-Z]{2}$/.test(p.iso2Code))
      throw new Error("Código de país inválido.");
    nombres.push(traduccion.of(p.iso2Code) || p.name.trim());
  }
  if (!nombres.length) throw new Error("El servicio no devolvió países.");
  return ordenar(nombres);
}
export class PaisesService extends ApiService {
  constructor(opciones = {}) {
    super(opciones);
    this.url =
      opciones.url ??
      "https://api.worldbank.org/v2/country?format=json&per_page=400";
  }
  async obtenerPaises(signal) {
    const nombres = normalizarPaises(await this.json(this.url, signal));
    if (signal?.aborted) throw new Error("Solicitud cancelada.");
    const datos = {
      nombres,
      consulta: new Date().toISOString(),
      fuente: "Banco Mundial",
    };
    this.guardar(CLAVE, datos);
    return datos;
  }
  respaldo() {
    const d = this.leer(CLAVE);
    if (
      d?.fuente === "Banco Mundial" &&
      Number.isFinite(Date.parse(d.consulta)) &&
      Array.isArray(d.nombres) &&
      d.nombres.length &&
      d.nombres.every(
        (n) => typeof n === "string" && n.trim() && n.length <= 100,
      )
    )
      return { ...d, nombres: ordenar(d.nombres) };
    return {
      nombres: ordenar(LOCAL),
      consulta: null,
      fuente: "Catálogo local de países",
    };
  }
}
