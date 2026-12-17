



const IMAGENES_ANTIGUAS = { gala: ["hc", 8], novias: ["br", 8], quinceaneras: ["xv", 12] };
const rutasImagenes = {};
for (const [carpeta, [prefijo, cantidad]] of Object.entries(IMAGENES_ANTIGUAS)) {
  for (let i = 1; i <= cantidad; i++) {
    const base = `recursos/imagenes/${carpeta}/${prefijo}-${String(i).padStart(3, "0")}`;
    rutasImagenes[`${base}-frente.svg`] = `${base}-frente.webp`;
    rutasImagenes[`${base}-espalda.svg`] = `${base}-detalle.webp`;
    rutasImagenes[`${base}-espalda.webp`] = `${base}-detalle.webp`;
  }
}
for (const portada of ["gala", "novias", "quinceaneras", "portada"])
  rutasImagenes[`recursos/imagenes/inicio/${portada}.svg`] = `recursos/imagenes/inicio/${portada}.webp`;


const textos = {
  "Obsidiana combina satén en tono negro con una silueta sirena. Diseño concebido para vestido de noche, con confección cuidadosa y detalles personalizables.": "Un vestido negro de satén con corte sirena y bordados que enmarcan la figura. Ideal para una noche de gala.",
  "Luz de Medianoche combina seda en tono azul royal con una silueta línea a. Diseño concebido para alfombra roja, con confección cuidadosa y detalles personalizables.": "La seda azul royal aporta movimiento a esta falda en línea A. Una elección para una entrada memorable.",
  "Velvet Night combina encaje en tono borgoña con una silueta sirena. Diseño concebido para vestido de gala, con confección cuidadosa y detalles personalizables.": "Encaje borgoña y una silueta sirena que resalta la cintura. Un diseño pensado para celebraciones de noche.",
  "Eclipse combina organza en tono negro con una silueta princesa. Diseño concebido para vestido de gala, con confección cuidadosa y detalles personalizables.": "Organza negra en capas y una falda amplia que se mueve con cada paso. Los bordados completan el diseño.",
  "Esencia Real combina seda en tono esmeralda con una silueta línea a. Diseño concebido para vestido de gala, con confección cuidadosa y detalles personalizables.": "Una falda en línea A de seda esmeralda, con caída fluida y un color que destaca por sí solo.",
  "Áurea combina satén en tono champagne con una silueta sirena. Diseño concebido para vestido de cóctel, con confección cuidadosa y detalles personalizables.": "Satén champagne de brillo suave y corte sirena. Una propuesta elegante para una recepción o un cóctel.",
  "Rosa Imperial combina tul bordado en tono rosa con una silueta princesa. Diseño concebido para vestido de gala, con confección cuidadosa y detalles personalizables.": "Tul rosa bordado y una falda de princesa con volumen. Los motivos florales aportan un toque romántico.",
  "Jardín de Jade combina encaje en tono esmeralda con una silueta línea a. Diseño concebido para vestido de noche, con confección cuidadosa y detalles personalizables.": "Encaje esmeralda sobre una silueta en línea A. Un vestido de noche con textura y movimiento.",
  "Promesa combina seda en tono marfil con una silueta línea a. Diseño concebido para ceremonia, con confección cuidadosa y detalles personalizables.": "Seda marfil de caída suave y una falda en línea A. Un diseño sobrio para la ceremonia.",
  "Alba combina satén en tono marfil con una silueta sirena. Diseño concebido para civil, con confección cuidadosa y detalles personalizables.": "Satén marfil, corte sirena y bordados delicados. Una alternativa refinada para una boda civil.",
  "Votos Eternos combina organza en tono champagne con una silueta princesa. Diseño concebido para ceremonia, con confección cuidadosa y detalles personalizables.": "Organza champagne en una falda de princesa que aporta ligereza y volumen al conjunto.",
  "Lirio combina encaje en tono marfil con una silueta línea a. Diseño concebido para ceremonia, con confección cuidadosa y detalles personalizables.": "Encaje marfil de inspiración floral y una silueta en línea A. Un vestido romántico para la ceremonia.",
  "Sueño de Marfil combina tul bordado en tono marfil con una silueta princesa. Diseño concebido para ceremonia, con confección cuidadosa y detalles personalizables.": "Tul marfil bordado, con una falda amplia que destaca por sus detalles. Pensado para una boda de ensueño.",
  "Amelie combina seda en tono champagne con una silueta sirena. Diseño concebido para recepción, con confección cuidadosa y detalles personalizables.": "Seda champagne y corte sirena de líneas limpias. Una opción para disfrutar de la recepción.",
  "Brisa combina organza en tono marfil con una silueta línea a. Diseño concebido para civil, con confección cuidadosa y detalles personalizables.": "Organza marfil de textura ligera y corte en línea A. Una elección sencilla y elegante para la boda civil.",
  "Rosée combina encaje en tono rosa con una silueta sirena. Diseño concebido para recepción, con confección cuidadosa y detalles personalizables.": "Encaje rosa suave y silueta sirena. Un toque de color para celebrar después de la ceremonia.",
  "Corona de Luz combina tul bordado en tono champagne con una silueta princesa. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Tul champagne y una falda de princesa que destaca con la luz. Un diseño para celebrar los quince años.",
  "Princesa de Jade combina satén en tono esmeralda con una silueta princesa. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Satén esmeralda y una falda amplia de princesa. El color intenso es el protagonista de este vestido.",
  "Jardín de Aurora combina organza en tono rosa con una silueta línea a. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Organza rosa y bordados de inspiración floral sobre una silueta en línea A.",
  "Flor Encantada combina tul bordado en tono esmeralda con una silueta princesa. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Tul esmeralda bordado y falda de princesa, inspirado en los jardines y sus colores.",
  "Constelación combina tul bordado en tono azul royal con una silueta princesa. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Tul azul royal y una falda amplia con detalles que evocan un cielo estrellado.",
  "Luna de Cristal combina seda en tono champagne con una silueta línea a. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Seda champagne en línea A, con bordados que aportan brillo sin restar ligereza.",
  "Nova combina satén en tono negro con una silueta sirena. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Satén negro con corte sirena. Una interpretación moderna de los vestidos de quince años.",
  "Aura Moderna combina seda en tono rosa con una silueta línea a. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Seda rosa de caída suave y falda en línea A. Un diseño fresco para una celebración contemporánea.",
  "Raíces combina tul bordado en tono borgoña con una silueta princesa. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Tul borgoña bordado y falda de princesa. Los tonos cálidos recuerdan las celebraciones mexicanas.",
  "Flor de México combina encaje en tono esmeralda con una silueta línea a. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Encaje esmeralda en una silueta en línea A, con motivos que evocan flores y hojas.",
  "Ensueño combina organza en tono rosa con una silueta princesa. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Organza rosa en capas y una falda de princesa. Una propuesta romántica y ligera.",
  "Corazón de Seda combina seda en tono marfil con una silueta sirena. Diseño concebido para vestido xv, con confección cuidadosa y detalles personalizables.": "Seda marfil, corte sirena y detalles bordados para una celebración de estilo clásico.",
  "Tomar medidas ficticias": "Tomar medidas",
  "Solicitud de una persona adulta responsable ficticia.": "Solicitud de una persona adulta responsable.",
  "Prueba privada de demostración.": "Prueba privada de colección.",
  "Colección Midnight Elegance: noches de ciudad y contrastes de luz, reinterpretados en propuestas de alta costura.": "Vestidos de noche en tonos intensos, con contrastes de luz, satén y encaje.",
  "Colección Royal Essence: palacios y joyas de tonos intensos, reinterpretados en propuestas de alta costura.": "Una selección inspirada en los colores de las joyas y la elegancia de los grandes salones.",
  "Colección Eternal Vows: líneas puras y promesas atemporales, reinterpretados en propuestas de alta costura.": "Vestidos de novia de líneas limpias y tejidos delicados, pensados para la ceremonia.",
  "Colección Ivory Dreams: jardines y detalles románticos, reinterpretados en propuestas de alta costura.": "Encajes, transparencias y detalles románticos para celebrar el amor.",
  "Colección Royal Fantasy: cuentos de realeza y jardines encantados, reinterpretados en propuestas de alta costura.": "Faldas amplias, flores y colores de cuento para celebrar los quince años.",
  "Colección Celestial Bloom: cielos estrellados y tradición mexicana, reinterpretados en propuestas de alta costura.": "Diseños que combinan colores de cielo nocturno con detalles de inspiración mexicana.",
  "Presentación académica ficticia de la colección Midnight Elegance, con una selección de sus diseños y una explicación de sus materiales.": "Una noche dedicada a los vestidos de gala de Midnight Elegance, con sedas, encajes y tonos profundos.",
  "Salón VELMORA · Ciudad de México (ficticio)": "Salón VELMORA · Ciudad de México",
  "Presentación académica ficticia de la colección Eternal Vows, con una selección de sus diseños y una explicación de sus materiales.": "Una presentación de Eternal Vows que reúne vestidos de novia de líneas delicadas y acabados artesanales.",
  "Presentación académica ficticia de la colección Royal Essence, con una selección de sus diseños y una explicación de sus materiales.": "Descubre los colores de Royal Essence en una presentación dedicada a la temporada de primavera.",
  "Presentación académica ficticia de la colección Celestial Bloom, con una selección de sus diseños y una explicación de sus materiales.": "Celestial Bloom reúne vestidos de quince años inspirados en el cielo nocturno y las celebraciones mexicanas.",
  "Proponemos elegir un color principal y repetirlo en detalles pequeños. El tejido también altera la percepción del tono: el satén refleja la luz y el tul la difunde. La prueba con iluminación similar a la del evento ayuda a elegir.": "Para una gala, elige un color que destaque y combínalo con accesorios discretos. El satén refleja la luz, mientras que el tul ofrece un acabado más suave. Conviene probar el vestido con una iluminación similar a la del evento.",
  "Un tono protagonista y accesorios discretos pueden dar equilibrio visual.": "El color puede cambiar por completo la apariencia de un vestido.",
  "Redacción VELMORA (ficticia)": "Redacción VELMORA",
  "Los vestidos de ceremonia se relacionan con recuerdos familiares y decisiones personales. En nuestra propuesta editorial, conservar un boceto y una muestra de tela permite registrar el proceso creativo sin convertirlo en una regla universal.": "Un vestido de ceremonia suele estar ligado a una fecha, una persona o una historia familiar. Conservar una muestra de tela, una fotografía o un boceto es una forma de recordar los pequeños detalles de ese día.",
  "Una prenda puede conservar el significado de una celebración.": "Hay prendas que guardan recuerdos de toda una vida.",
  "Adrián Laurent es un personaje académico. Su método ficticio comienza con una conversación sobre el evento, continúa con pruebas de silueta y culmina en una propuesta que combina comodidad y expresión personal.": "Adrián Laurent parte de una conversación con la clienta para conocer el evento y sus preferencias. Después se elige la silueta, se revisan los tejidos y se afinan los detalles en las pruebas de confección.",
  "Conoce el enfoque del director creativo ficticio de VELMORA.": "Así comienza el diseño de una prenda en nuestro atelier.",
  "Un boceto vectorial permite modificar la silueta y el color sin producir una prenda real. El presupuesto dinámico ayuda a comprender el efecto de cada complemento. El resultado es orientativo, no una simulación física.": "Puedes probar distintos colores, tejidos y complementos desde el configurador. El boceto sirve como referencia y la cotización permite comparar las opciones antes de solicitar una cita.",
  "La personalización digital puede ayudar a comparar opciones.": "El Atelier digital permite explorar ideas antes de elegir los acabados.",
  "Los complementos desmontables permiten imaginar distintas combinaciones. Cuidar los materiales, reparar cuando sea posible y planear la confección son decisiones que pueden reducir desperdicios. No afirmamos certificaciones ambientales de la marca ficticia.": "Una capa desmontable o un complemento diferente permiten usar el mismo vestido en otras ocasiones. Elegir buenos materiales y cuidar las prendas ayuda a conservarlas durante más tiempo.",
  "Diseñar para reutilizar puede ampliar las posibilidades de una prenda.": "Los pequeños cambios pueden dar una segunda vida a un vestido.",
  "La diversidad de expresiones textiles mexicanas invita a estudiar su contexto y respetar la autoría de las comunidades. Herencia Mexicana es una temática ficticia inspirada en una paleta de celebración; no reproduce diseños comunitarios específicos.": "En Herencia Mexicana destacan los tonos borgoña, esmeralda y los detalles florales. La colección toma inspiración de los colores de nuestras celebraciones, con una interpretación propia que respeta la riqueza del trabajo textil de las comunidades.",
  "Una mirada creativa a los colores y las memorias de México.": "Los colores y las tradiciones de México inspiran nuevas propuestas de diseño.",
  "Presentación privada de la colección Midnight Elegance con una selección de diseños y una curaduría de materiales y siluetas.": "Una noche dedicada a los vestidos de gala de Midnight Elegance, con sedas, encajes y tonos profundos.",
  "Casa VELMORA · Ciudad de México": "Salón VELMORA · Ciudad de México",
  "Presentación privada de la colección Eternal Vows con una selección de diseños y una curaduría de materiales y siluetas.": "Una presentación de Eternal Vows que reúne vestidos de novia de líneas delicadas y acabados artesanales.",
  "Presentación privada de la colección Royal Essence con una selección de diseños y una curaduría de materiales y siluetas.": "Descubre los colores de Royal Essence en una presentación dedicada a la temporada de primavera.",
  "Presentación privada de la colección Celestial Bloom con una selección de diseños y una curaduría de materiales y siluetas.": "Celestial Bloom reúne vestidos de quince años inspirados en el cielo nocturno y las celebraciones mexicanas.",
  "El método creativo de VELMORA comienza con una conversación sobre el evento, continúa con pruebas de silueta y culmina en una propuesta que combina comodidad, presencia y expresión personal.": "Adrián Laurent parte de una conversación con la clienta para conocer el evento y sus preferencias. Después se elige la silueta, se revisan los tejidos y se afinan los detalles en las pruebas de confección.",
  "Conoce el enfoque creativo detrás de VELMORA.": "Así comienza el diseño de una prenda en nuestro atelier.",
  "El configurador permite modificar la silueta y el color para visualizar el diseño antes de producción. El presupuesto dinámico ayuda a comprender el efecto de cada complemento y a planear el acabado final.": "Puedes probar distintos colores, tejidos y complementos desde el configurador. El boceto sirve como referencia y la cotización permite comparar las opciones antes de solicitar una cita.",
  "Los complementos desmontables permiten imaginar distintas combinaciones. Cuidar los materiales, reparar cuando sea posible y planear la confección son decisiones que ayudan a prolongar la vida de cada diseño.": "Una capa desmontable o un complemento diferente permiten usar el mismo vestido en otras ocasiones. Elegir buenos materiales y cuidar las prendas ayuda a conservarlas durante más tiempo.",
  "La diversidad de expresiones textiles mexicanas invita a estudiar su contexto y respetar la autoría de las comunidades. Herencia Mexicana retoma una paleta de celebración y un espíritu festivo desde una lectura contemporánea.": "En Herencia Mexicana destacan los tonos borgoña, esmeralda y los detalles florales. La colección toma inspiración de los colores de nuestras celebraciones, con una interpretación propia que respeta la riqueza del trabajo textil de las comunidades."
};

export const ACTUALIZACIONES = { ...rutasImagenes, ...textos };
