import { Personaje } from "../personaje.js";
import { estadisticas_personajes } from "../../data/personaje.stats.js";
import { habilidades_personajes } from "../../data/personaje.habilidades.js";
import { pasivas_personajes } from "../../data/personaje.pasivas.js";

const { camaleon } = estadisticas_personajes;
const { camaleon: habilidadesCamaleon } = habilidades_personajes;
const { camaleon: pasivasCamaleon } = pasivas_personajes;

const HABILIDAD_COPIAR_ORIGINAL = habilidadesCamaleon.CopiarHabilidad;

export class Camaleon extends Personaje {
  #habilidadCopiada = null;
  #indiceHabilidadCopiada = -1;

  constructor() {
    super(
      "Camaleón",
      camaleon.vida,
      camaleon.ataque,
      camaleon.defensa,
      camaleon.agilidad,
      [...Object.values(habilidadesCamaleon)],
      pasivasCamaleon
    );
  }

  finalizarCopia(habilidadIndexOponente, oponente) {
    const habilidadA_Copiar = oponente.habilidades[habilidadIndexOponente];
    if (!habilidadA_Copiar) {
      return "El oponente no tiene una habilidad en ese índice.";
    }

    this.#habilidadCopiada = JSON.parse(JSON.stringify(habilidadA_Copiar));
    this.#habilidadCopiada.cooldownActual = 0;

    this.#indiceHabilidadCopiada = this.habilidades.findIndex(
      (h) => h.nombre === HABILIDAD_COPIAR_ORIGINAL.nombre
    );

    if (this.#indiceHabilidadCopiada !== -1) {
      this.habilidades[this.#indiceHabilidadCopiada] = this.#habilidadCopiada;
      HABILIDAD_COPIAR_ORIGINAL.cooldownActual =
        HABILIDAD_COPIAR_ORIGINAL.cooldownMaximo;
    }

    return `${this.nombre} ha copiado la habilidad: ¡${
      this.#habilidadCopiada.nombre
    }!`;
  }

  usarHabilidad(objetivo, habilidadIndex) {
    const habilidad = this.habilidades[habilidadIndex];
    if (!habilidad) return "Habilidad inválida seleccionada.";
    if (habilidad.cooldownActual > 0)
      return `¡La habilidad ${habilidad.nombre} está en cooldown!`;

    // CASO 1: Usando la habilidad de COPIAR por primera vez
    if (habilidad.nombre === HABILIDAD_COPIAR_ORIGINAL.nombre) {
      if (objetivo.habilidades.length === 0) {
        return `${objetivo.nombre} no tiene habilidades que copiar.`;
      }
      // Le decimos a Combate que necesitamos que el jugador elija
      return { accion: "necesita_seleccion_habilidad", objetivo: objetivo };
    }

    // CASO 2: Usando la habilidad que FUE COPIADA
    if (
      this.#habilidadCopiada &&
      habilidad.nombre === this.#habilidadCopiada.nombre
    ) {
      // Usamos la lógica de ataque base como un genérico para la habilidad copiada.
      const dañoTotal = this.ataque + (habilidad.poder || 0);
      let informe = objetivo.recibirDaño(dañoTotal, this);
      informe = `${this.nombre} usa la habilidad copiada ${habilidad.nombre} causando ${dañoTotal} de daño. ${informe}`;

      // Restaurar el estado original
      this.habilidades[this.#indiceHabilidadCopiada] =
        HABILIDAD_COPIAR_ORIGINAL;
      this.#habilidadCopiada = null;
      this.#indiceHabilidadCopiada = -1;

      return informe;
    }

    let informe = "";
    switch (habilidad.nombre) {
      case "Camuflaje":
        this.bonosTemporales.agilidad =
          (this.bonosTemporales.agilidad || 0) + 10;
        informe = `${this.nombre} usa ${habilidad.nombre} y aumenta su agilidad.`;
        habilidad.cooldownActual = habilidad.cooldownMaximo;
        break;
      default:
        informe = "Habilidad no reconocida.";
        break;
    }
    return informe;
  }
}
