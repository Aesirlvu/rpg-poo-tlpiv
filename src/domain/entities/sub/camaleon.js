import { Personaje } from "../personaje.js";
import { estadisticas_personajes } from "../../data/personaje.stats.js";
import { habilidades_personajes } from "../../data/personaje.habilidades.js";
import { pasivas_personajes } from "../../data/personaje.pasivas.js";

const { camaleon } = estadisticas_personajes;
const { camaleon: habilidadesCamaleon } = habilidades_personajes;
const { camaleon: pasivasCamaleon } = pasivas_personajes;

// Guardamos la habilidad original para poder restaurarla después
const HABILIDAD_COPIAR_ORIGINAL = habilidadesCamaleon.CopiarHabilidad;

export class Camaleon extends Personaje {
  // Almacenará el objeto completo de la habilidad copiada
  #habilidadCopiada = null;
  // Almacenará el índice donde estaba "Copiar Habilidad"
  #indiceHabilidadCopiada = -1;

  constructor() {
    super(
      "Camaleón",
      camaleon.vida,
      camaleon.ataque,
      camaleon.defensa,
      camaleon.agilidad,
      // Hacemos una copia para poder modificar el array sin afectar el original
      [...Object.values(habilidadesCamaleon)],
      pasivasCamaleon
    );
  }

  /**
   * Este método es llamado por Combate DESPUÉS de que el jugador ha elegido qué habilidad copiar.
   */
  finalizarCopia(habilidadIndexOponente, oponente) {
    const habilidadA_Copiar = oponente.habilidades[habilidadIndexOponente];
    if (!habilidadA_Copiar) {
      return "El oponente no tiene una habilidad en ese índice.";
    }

    // 1. Hacemos una copia profunda de la habilidad para no afectar al oponente
    this.#habilidadCopiada = JSON.parse(JSON.stringify(habilidadA_Copiar));
    this.#habilidadCopiada.cooldownActual = 0; // La habilidad copiada está lista para usar

    // 2. Buscamos dónde está "Copiar Habilidad" en nuestra lista
    this.#indiceHabilidadCopiada = this.habilidades.findIndex(
      (h) => h.nombre === HABILIDAD_COPIAR_ORIGINAL.nombre
    );

    // 3. Reemplazamos "Copiar Habilidad" con la nueva habilidad copiada
    if (this.#indiceHabilidadCopiada !== -1) {
      this.habilidades[this.#indiceHabilidadCopiada] = this.#habilidadCopiada;
      // Ponemos la habilidad original de COPIAR en cooldown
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

    // --- LÓGICA DE ESTADO ---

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
      // Una versión más avanzada tendría un sistema de efectos aquí.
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

    // --- FIN DE LÓGICA DE ESTADO ---

    // Lógica para otras habilidades normales del Camaleón (ej. Camuflaje)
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
