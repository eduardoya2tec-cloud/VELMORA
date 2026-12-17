








export class GestorVistas {
  constructor(contenedor, estado, alCambiar) {
    this.contenedor = contenedor;
    this.estado = estado;
    this.alCambiar = alCambiar;
    this.vistas = new Map();
    this.vistaMontada = null;
  }

  registrar(id, vista) {
    this.vistas.set(id, vista);
  }

  mostrar(id, contexto = {}, enfocar = true) {
    const vista = this.vistas.get(id);
    if (!vista || this.vistaMontada?.ocupado) return false;

    if (
      this.vistaMontada &&
      this.vistaMontada !== vista &&
      this.vistaMontada.antesDeSalir?.() === false
    )
      return false;
    this.vistaMontada?.unmount?.();
    const contenido = vista.render(contexto);
    this.estado.cambiarVista(id, contexto);
    this.contenedor.replaceChildren(contenido);
    this.vistaMontada = vista;
    vista.mount?.(this.contenedor, contexto);
    this.contenedor.scrollTop = 0;
    this.alCambiar(vista, this.estado);

    if (enfocar) {
      const titulo = this.contenedor.querySelector("h1") || this.contenedor;
      titulo.setAttribute("tabindex", "-1");
      titulo.focus({ preventScroll: true });
    }
    return true;
  }
}
