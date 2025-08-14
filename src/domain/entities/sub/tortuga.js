import { Personaje } from "../personaje.js";
import { habilidades_personajes } from "../../data/personaje.habilidades.js";
import { estadisticas_personajes } from "../../data/personaje.stats.js";
import { pasivas_personajes } from "../../data/personaje.pasivas.js";

const { tortuga } = estadisticas_personajes;
const { tortuga: habilidadesTortuga } = habilidades_personajes;
const { tortuga: pasivasTortuga } = pasivas_personajes;

export class Tortuga extends Personaje {
  constructor() {
    super(
      "Tortuga",
      tortuga.vida,
      tortuga.ataque,
      tortuga.defensa,
      tortuga.agilidad,
      [habilidadesTortuga.EscudoCaparazón, habilidadesTortuga.Refugio],
      pasivasTortuga
    );
  }

  usarHabilidad(objetivo, habilidadIndex) {
    const habilidad = this.habilidades[habilidadIndex];
    if (!habilidad) return "Habilidad inválida seleccionada.";
    if (habilidad.cooldownActual > 0)
      return `¡La habilidad ${habilidad.nombre} está en cooldown!`;

    let informe = "";
    switch (habilidad.nombre) {
      case "Escudo Caparazón":
        // CORREGIDO: Se modifica bonosTemporales.
        this.bonosTemporales.defensa = (this.bonosTemporales.defensa || 0) + 15;
        informe = `${this.nombre} usa ${habilidad.nombre} y aumenta masivamente su defensa.`;
        break;
      case "Refugio":
        // CORREGIDO: Se modifica bonosTemporales.
        this.bonosTemporales.defensa =
          (this.bonosTemporales.defensa || 0) + habilidad.poder;
        informe = `${this.nombre} usa ${habilidad.nombre} y aumenta su defensa.`;
        break;
      default:
        informe = "Habilidad no reconocida.";
        break;
    }

    if (informe !== "Habilidad no reconocida.") {
      habilidad.cooldownActual = habilidad.cooldownMaximo;
    }
    return informe;
  }
}
