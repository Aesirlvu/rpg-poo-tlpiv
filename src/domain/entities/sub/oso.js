import { habilidades_personajes } from "../../data/personaje.habilidades.js";
import { pasivas_personajes } from "../../data/personaje.pasivas.js";
import { estadisticas_personajes } from "../../data/personaje.stats.js";
import { Personaje } from "../personaje.js";

const { oso } = estadisticas_personajes;
const { oso: habilidadesOso } = habilidades_personajes;
const { oso: pasivasOso } = pasivas_personajes;

export class Oso extends Personaje {
  constructor() {
    super(
      "Oso",
      oso.vida,
      oso.ataque,
      oso.defensa,
      oso.agilidad,
      [habilidadesOso.Hibernar, habilidadesOso.AtaqueFeroz],
      pasivasOso
    );
  }

  // La lógica de la habilidad activa sigue aquí
  usarHabilidad(objetivo, habilidadIndex) {
    const habilidad = this.habilidades[habilidadIndex];
    if (!habilidad) return "Habilidad inválida seleccionada.";
    if (habilidad.cooldownActual > 0)
      return `¡La habilidad ${habilidad.nombre} está en cooldown!`;

    let informe = "";
    switch (habilidad.nombre) {
      case "Hibernar":
        this._curarse(habilidad.poder);
        informe = `${this.nombre} usa ${habilidad.nombre} y recupera ${habilidad.poder} de vida.`;
        break;
      case "Ataque Feroz":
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
