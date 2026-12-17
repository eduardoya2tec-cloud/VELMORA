




import { EstadoAplicacion } from "./core/EstadoAplicacion.js";
import { GestorVistas } from "./core/GestorVistas.js";
import { StorageService } from "./servicios/StorageService.js";
import { origenPrenda } from "./componentes/catalogo.js";
import { VistaInicio } from "./vistas/VistaInicio.js";
import { VistaColecciones } from "./vistas/VistaColecciones.js";
import { VistaColeccionDetalle } from "./vistas/VistaColeccionDetalle.js";
import { VistaCatalogo } from "./vistas/VistaCatalogo.js";
import { VistaPrendaDetalle } from "./vistas/VistaPrendaDetalle.js";
import { VistaAtelier } from "./vistas/VistaAtelier.js";
import { VistaEditorial } from "./vistas/VistaEditorial.js";
import { VistaEditorialDetalle } from "./vistas/VistaEditorialDetalle.js";
import { VistaAdvisor } from "./vistas/VistaAdvisor.js";
import { VistaCitas } from "./vistas/VistaCitas.js";
import { VistaPerfil } from "./vistas/VistaPerfil.js";
import { VistaAdministracion } from "./vistas/VistaAdministracion.js";
import { VistaAdminModulo } from "./vistas/VistaAdminModulo.js";
import { VistaDatos } from "./vistas/VistaDatos.js";

const $ = (selector) => document.querySelector(selector);
const contenido = $("#contenido");
const menu = $("#menu-lateral");
const botonMenu = $("#abrir-menu");


const almacenamiento = {
  getItem: (clave) => window.localStorage.getItem(clave),
  setItem: (clave, valor) => window.localStorage.setItem(clave, valor),
};
const estado = new EstadoAplicacion(new StorageService(almacenamiento));




function inicializarMusica() {
  const audio = $("#audio-ambiente");
  const boton = $("#toggle-musica");
  const etiqueta = $("[data-musica-estado]");
  if (!audio || !boton || !etiqueta) return;
  const clave = "velmora-musica";
  let preferencia = "on";
  try {
    preferencia = window.localStorage.getItem(clave) || "on";
  } catch {}
  let intentoPendiente = preferencia === "on";
  audio.volume = 0.28;

  const guardarPreferencia = (valor) => {
    preferencia = valor;
    try {
      window.localStorage.setItem(clave, valor);
    } catch {}
  };
  const actualizar = () => {
    const encendida = preferencia === "on" && !audio.paused;
    etiqueta.textContent = encendida ? "ON" : "OFF";
    boton.setAttribute("aria-pressed", String(encendida));
    boton.setAttribute("aria-label", encendida ? "Desactivar música ambiental" : "Activar música ambiental");
  };
  const reproducir = async () => {
    if (preferencia !== "on") return;
    try {
      await audio.play();
      intentoPendiente = false;
    } catch {
      intentoPendiente = true;
    }
    actualizar();
  };

  boton.addEventListener("click", async () => {
    if (preferencia === "on" && !audio.paused) {
      guardarPreferencia("off");
      intentoPendiente = false;
      audio.pause();
      actualizar();
      return;
    }
    guardarPreferencia("on");
    await reproducir();
  });
  const activarPorInteraccion = (evento) => {
    if (evento.target.closest?.("#toggle-musica")) return;
    if (intentoPendiente && preferencia === "on" && audio.paused) reproducir();
  };
  for (const evento of ["pointerdown", "keydown", "touchstart"])
    document.addEventListener(evento, activarPorInteraccion, { passive: true });
  actualizar();
  reproducir();
}



function actualizarAvisoGuardado(mensaje) {
  $("#aviso-global").textContent = /^(No se pudo|Cambios solo|El respaldo local|Error al cargar)/.test(mensaje)
    ? mensaje
    : "";
}
estado.alCambiarGuardado = actualizarAvisoGuardado;


function actualizarPerfilCabecera() {
  const cliente = estado.casaDeModas.buscar("clientes", estado.perfilActivo);
  const contador = $("#contador-favoritos");
  contador.textContent = estado.datosListos ? estado.casaDeModas.favoritosDe(estado.perfilActivo).length : "—";
  contador.closest("button").setAttribute("aria-label", `Favoritos: ${contador.textContent}`);
  const botonPerfil = $(".perfil-header");
  botonPerfil.setAttribute("aria-label", cliente ? `Mi perfil: ${cliente.nombre}` : "Mi perfil: sin cliente seleccionado");
  botonPerfil.title = cliente ? `Perfil activo: ${cliente.nombre}` : "Seleccionar perfil";
}

document.addEventListener("velmora:perfil", actualizarPerfilCabecera);


function opcionMenuDe(vista, contexto) {
  if (vista === "coleccion-detalle") return "colecciones";
  if (vista === "prenda-detalle")
    vista = contexto.origen === "coleccion-detalle" ? "colecciones" : origenPrenda(contexto.origen);
  return vista.replace(/^(tecnicas|pasarelas|revista)-detalle$/, "$1");
}


function actualizarInterfaz(vista, estado) {
  actualizarPerfilCabecera();
  actualizarAvisoGuardado(estado.estadoGuardado);
  const indicadores = estado.casaDeModas.indicadores();
  for (const nodo of contenido.querySelectorAll("[data-conteo]"))
    nodo.textContent = estado.datosListos ? String(indicadores[nodo.dataset.conteo]).padStart(2, "0") : "—";
  const aviso = contenido.querySelector("[data-estado-datos]");
  if (aviso) aviso.textContent = estado.estadoGuardado;
  document.title = `VELMORA | ${vista.titulo}`;
  $("#estado-vista strong").textContent = vista.titulo;

  
  const admin = estado.esAdministracion;
  $("#menu-publico").hidden = admin;
  $("#menu-admin").hidden = !admin;
  $("#acciones-publicas").hidden = admin;
  $("#regresar-publica").hidden = !admin;
  $("#titulo-menu").textContent = admin ? "Backstage" : "Navegación";

  const activa = opcionMenuDe(estado.vistaActual, estado.contextoActual);
  for (const opcion of menu.querySelectorAll("[data-vista]")) {
    const esActiva = opcion.dataset.vista === activa;
    opcion.classList.toggle("activa", esActiva);
    if (esActiva) opcion.setAttribute("aria-current", "page");
    else opcion.removeAttribute("aria-current");
  }
}


const gestor = new GestorVistas(contenido, estado, actualizarInterfaz);
gestor.registrar("inicio", new VistaInicio(contenido, estado));
gestor.registrar("colecciones", new VistaColecciones(estado));
gestor.registrar("coleccion-detalle", new VistaColeccionDetalle(estado));
gestor.registrar("prenda-detalle", new VistaPrendaDetalle(estado));


const divisiones = [
  { ruta: "gala", titulo: "Gala", division: "Gala", subtitulo: "Haute Couture",
    descripcion: "Creaciones exclusivas para noches y ocasiones especiales." },
  { ruta: "novias", titulo: "Novias", division: "Novia", subtitulo: "Bridal Couture",
    descripcion: "Diseños que acompañan el comienzo de una historia." },
  { ruta: "quinceaneras", titulo: "Quinceañeras", division: "XV", subtitulo: "Quinceañera Couture",
    descripcion: "Seis universos creativos para celebrar momentos inolvidables." },
];
for (const opciones of divisiones) gestor.registrar(opciones.ruta, new VistaCatalogo(estado, opciones));

gestor.registrar("atelier", new VistaAtelier(estado));


const editoriales = [
  { vista: "tecnicas", tipo: "tecnicas", titulo: "Arte y confección",
    descripcion: "Descubre los materiales, las técnicas y el trabajo artesanal detrás de cada creación." },
  { vista: "pasarelas", tipo: "eventos", titulo: "Pasarelas", video: true,
    descripcion: "Explora nuestros desfiles, presentaciones privadas y el calendario de eventos de la casa." },
  { vista: "revista", tipo: "articulos", titulo: "Revista",
    descripcion: "Moda, cultura, inspiración y diseño desde el universo editorial de VELMORA." },
];
for (const opciones of editoriales) {
  gestor.registrar(opciones.vista, new VistaEditorial(estado, opciones));
  gestor.registrar(
    opciones.vista + "-detalle",
    new VistaEditorialDetalle(estado, opciones.tipo, opciones.titulo, opciones.vista),
  );
}

gestor.registrar("advisor", new VistaAdvisor(estado));
gestor.registrar("citas", new VistaCitas(estado));
gestor.registrar("perfil", new VistaPerfil(estado));


gestor.registrar("administracion", new VistaAdministracion(estado));
for (const tipo of ["prendas", "colecciones", "clientes", "citas", "cotizaciones", "encargos", "contenido"])
  gestor.registrar("admin-" + tipo, new VistaAdminModulo(tipo, estado));
gestor.registrar(
  "admin-datos",
  new VistaDatos(estado, () => gestor.mostrar(estado.vistaActual, estado.contextoActual, false)),
);


function actualizarBotonMenu() {
  botonMenu.setAttribute("aria-expanded", String(menu.open));
  botonMenu.setAttribute("aria-label", menu.open ? "Cerrar menú" : "Abrir menú");
}
function cerrarMenu() {
  if (menu.open) menu.close();
  actualizarBotonMenu();
}
botonMenu.addEventListener("click", () => {
  if (!menu.open) menu.showModal();
  actualizarBotonMenu();
});
$("#cerrar-menu").addEventListener("click", cerrarMenu);
menu.addEventListener("cancel", (event) => {
  event.preventDefault();
  cerrarMenu();
});
menu.addEventListener("close", actualizarBotonMenu);

menu.addEventListener("click", (event) => {
  if (event.target !== menu) return;
  const r = menu.getBoundingClientRect();
  const fuera = event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
  if (fuera) cerrarMenu();
});



const CAMPOS_CONTEXTO = ["seccion", "id", "origen", "coleccionId", "cotizacionId", "editorialId", "conservar"];
document.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-vista]");
  if (!boton || boton.disabled) return;
  cerrarMenu();
  if (boton.dataset.vista === "volver-publica") {
    const { vista, contexto } = estado.ultimaPublica;
    gestor.mostrar(vista, { ...contexto, conservar: true });
    return;
  }
  const contexto = {};
  for (const campo of CAMPOS_CONTEXTO) if (boton.dataset[campo]) contexto[campo] = boton.dataset[campo];
  gestor.mostrar(boton.dataset.vista, contexto);
});


inicializarMusica();
gestor.mostrar("inicio", {}, false); 

async function cargarDatos() {
  try {
    await estado.inicializar();
  } catch (error) {
    estado.estadoGuardado = `Error al cargar registros: ${error.message} Revisa el servidor y vuelve a cargar la página.`;
  }
  gestor.mostrar(estado.vistaActual, { ...estado.contextoActual, conservar: true }, false);
}
cargarDatos();
