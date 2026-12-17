
const colores = {
  Negro: "#24242a",
  Marfil: "#f1e5ce",
  Champagne: "#c8a77b",
  Borgoña: "#782c45",
  Esmeralda: "#267457",
  "Azul royal": "#344ea1",
  Rosa: "#c884a3",
};
const faldas = {
  Princesa:
    "M108 110 Q98 157 76 205 L25 309 Q140 342 255 309 L204 205 Q182 157 172 110Z",
  "Línea A": "M108 110 Q100 170 62 311 Q140 329 218 311 Q180 170 172 110Z",
  Sirena:
    "M108 110 Q91 155 111 216 Q113 248 66 313 Q140 332 214 313 Q167 248 169 216 Q189 155 172 110Z",
  Recta: "M107 115 L98 312 L133 312 L140 172 L147 312 L182 312 L173 115Z",
  Entallada:
    "M107 115 Q99 166 111 220 L115 312 L135 312 L140 172 L145 312 L165 312 L169 220 Q181 166 173 115Z",
};
const escotes = {
  Corazón: "M108 48 Q123 53 140 67 Q157 53 172 48",
  V: "M108 48 L140 79 L172 48",
  Redondo: "M108 48 Q140 81 172 48",
};
export function actualizarBoceto(svg, d) {
  const color = colores[d.color] || colores.Negro;
  const traje = d.tipo === "Traje";
  const falda = faldas[d.silueta] || faldas.Princesa;
  const torso = traje
    ? "M109 43 L125 43 L140 75 L155 43 L171 43 L184 73 L170 105 L177 153 L103 153 L110 105 L96 73Z"
    : (escotes[d.escote] || escotes.Corazón) +
      " L180 78 Q170 95 172 110 Q140 125 108 110 Q110 95 100 78Z";
  const mangas =
    d.mangas === "Larga"
      ? "M108 48 Q86 49 82 69 L61 145 L77 150 L101 88Z M172 48 Q194 49 198 69 L219 145 L203 150 L179 88Z"
      : d.mangas === "Corta"
        ? "M108 48 Q86 49 82 69 L78 87 L99 92 L106 73Z M172 48 Q194 49 198 69 L202 87 L181 92 L174 73Z"
        : "";
  const forma = (clave, camino, relleno) => {
    const n = svg.querySelector(`[data-svg-${clave}]`);
    n.setAttribute("d", camino);
    if (relleno) n.setAttribute("fill", relleno);
  };
  forma("falda", falda, color);
  forma("textura", falda);
  forma("mangas", mangas, color);
  forma("cuerpo", torso, color);
  forma(
    "costuras",
    traje
      ? d.solapa === "Pico"
        ? "M125 43 L115 66 L140 98 L165 66 L155 43 M140 98 V151"
        : "M125 43 L121 71 L140 98 L159 71 L155 43 M140 98 V151"
      : "M140 78 L140 110 M120 119 Q109 207 88 309 M160 119 Q171 207 192 309",
  );
  for (const extra of [
    "Capa",
    "Velo",
    "Sobrefalda",
    "Bordado",
    "Cristales",
    "Tiara",
  ])
    svg.querySelector(`[data-svg-${extra.toLowerCase()}]`).style.display =
      d.detalles.includes(extra) ? "" : "none";
  svg.querySelector("[data-svg-textura]").style.opacity =
    d.tejido === "Satén" ? ".22" : d.tejido === "Seda" ? ".35" : "1";
  svg.setAttribute(
    "aria-label",
    `Boceto de ${d.tipo}, silueta ${d.silueta}, color ${d.color}, ${d.detalles.join(", ") || "sin complementos"}`,
  );
}
