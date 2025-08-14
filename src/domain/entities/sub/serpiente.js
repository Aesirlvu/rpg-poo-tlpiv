import { Personaje } from "../personaje.js";
import { estadisticas_personajes } from "../../data/personaje.stats.js";
import { habilidades_personajes } from "../../data/personaje.habilidades.js";
import { pasivas_personajes } from "../../data/personaje.pasivas.js";

const { serpiente } = estadisticas_personajes;
const { serpiente: habilidadesSerpiente } = habilidades_personajes;
const { serpiente: pasivasSerpiente } = pasivas_personajes;

export class Serpiente extends Personaje {
  constructor() {
    super(
      "Serpiente",
      serpiente.vida,
      serpiente.ataque,
      serpiente.defensa,
      serpiente.agilidad,
      [
        habilidadesSerpiente.MordeduraVenenosa,
        habilidadesSerpiente.AtaqueRapido,
      ],
      pasivasSerpiente
    );
  }

  usarHabilidad(objetivo, habilidadIndex) {
    const habilidad = this.habilidades[habilidadIndex];
    if (!habilidad) return "Habilidad inválida seleccionada.";
    if (habilidad.cooldownActual > 0)
      return `¡La habilidad ${habilidad.nombre} está en cooldown!`;

    let informe = "";
    switch (habilidad.nombre) {
      case "Mordedura Venenosa":
        objetivo._aplicarVeneno();
        informe = `${this.nombre} usa ${habilidad.nombre} y envenena a ${objetivo.nombre}.`;
        break;
      case "Ataque Rápido":
        const dañoTotal = this.ataque + habilidad.poder;
        informe = objetivo.recibirDaño(dañoTotal, this);
        informe = `${this.nombre} usa ${habilidad.nombre} causando ${dañoTotal} de daño. ${informe}`;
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
