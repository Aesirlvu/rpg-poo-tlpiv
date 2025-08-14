import { Personaje } from "../personaje.js";
import { estadisticas_personajes } from "../../data/personaje.stats.js";
import { habilidades_personajes } from "../../data/personaje.habilidades.js";
import { pasivas_personajes } from "../../data/personaje.pasivas.js";

const { aguila } = estadisticas_personajes;
const { aguila: habilidadesAguila } = habilidades_personajes;
const { aguila: pasivasAguila } = pasivas_personajes;

export class Aguila extends Personaje {
  constructor() {
    super(
      "Águila",
      aguila.vida,
      aguila.ataque,
      aguila.defensa,
      aguila.agilidad,
      [habilidadesAguila.habilidadPicado, habilidadesAguila.VueloRápido],
      pasivasAguila
    );
  }

  usarHabilidad(objetivo, habilidadIndex) {
    const habilidad = this.habilidades[habilidadIndex];
    if (!habilidad) return "Habilidad inválida seleccionada.";
    if (habilidad.cooldownActual > 0)
      return `¡La habilidad ${habilidad.nombre} está en cooldown!`;

    let informe = "";
    switch (habilidad.nombre) {
      case "Picado Rápido":
        const daño = this.ataque * 1.5;
        informe = objetivo.recibirDaño(daño, this); // CORREGIDO: Se añade 'this'
        informe = `${this.nombre} usa ${habilidad.nombre} causando ${Math.floor(
          daño
        )} de daño. ${informe}`;
        break;
      case "Vuelo Rápido":
        // CORREGIDO: Se modifica bonosTemporales, no la stat directamente.
        this.bonosTemporales.agilidad =
          (this.bonosTemporales.agilidad || 0) + habilidad.poder;
        informe = `${this.nombre} usa ${habilidad.nombre} y su agilidad aumenta temporalmente.`;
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
