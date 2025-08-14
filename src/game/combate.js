export class Combate {
  #personaje1;
  #personaje2;
  #presentador;
  #turnoActual = 0;

  constructor(personaje1, personaje2, presentador) {
    this.#personaje1 = personaje1;
    this.#personaje2 = personaje2;
    this.#presentador = presentador;
  }

  async iniciar() {
    // Aplicamos efectos de inicio de combate (Pasiva del Camaleón)
    const efectosP1 = this.#personaje1._getTodosLosEfectos();
    const efectosP2 = this.#personaje2._getTodosLosEfectos();

    for (const efecto of efectosP1) {
      if (efecto.onInicioCombate)
        efecto.onInicioCombate(this.#personaje1, this.#personaje2);
    }
    for (const efecto of efectosP2) {
      if (efecto.onInicioCombate)
        efecto.onInicioCombate(this.#personaje2, this.#personaje1);
    }

    this.#presentador.mostrarBienvenida(this.#personaje1, this.#personaje2);
    await this.#presentador.pausaDramatica("Presiona Enter para continuar...");

    while (!this.verificarFin()) {
      await this.ejecutarTurno();
    }

    await this.terminar();
  }

  /**
   * Orquesta todas las acciones que ocurren en un único turno.
   */
  async ejecutarTurno() {
    const atacante =
      this.#turnoActual === 0 ? this.#personaje1 : this.#personaje2;
    const defensor =
      this.#turnoActual === 0 ? this.#personaje2 : this.#personaje1;

    this.#presentador.mostrarBannerDeTurno(atacante);
    await this.#presentador.mostrarTurno(atacante);

    atacante.reducirCooldown();
    const informeEstado = atacante.aplicarEfectosDeEstado();
    if (informeEstado) {
      this.#presentador.mostrarInformeDeAccion(informeEstado);
    }

    if (!atacante.estaVivo) return;

    const accionElegida = await this.#presentador.obtenerAccionDelUsuario(
      atacante,
      defensor
    );

    let informeAccion = "Acción no válida.";
    if (accionElegida.accion === "atacar") {
      informeAccion = atacante.atacar(accionElegida.objetivo);
    } else if (accionElegida.accion === "habilidad") {
      let resultadoHabilidad = atacante.usarHabilidad(
        accionElegida.objetivo,
        accionElegida.habilidadIndex
      );

      if (
        typeof resultadoHabilidad === "object" &&
        resultadoHabilidad.accion === "necesita_seleccion_habilidad"
      ) {
        const oponente = resultadoHabilidad.objetivo;
        const habilidadCopiadaIndex =
          await this.#presentador.seleccionarHabilidadDeOponente(oponente);

        if (
          habilidadCopiadaIndex !== "cancelar" &&
          habilidadCopiadaIndex !== -1
        ) {
          // Le pasamos la elección al Camaleón para que finalice el proceso
          informeAccion = atacante.finalizarCopia(
            habilidadCopiadaIndex,
            oponente
          );
        } else {
          informeAccion = `${atacante.nombre} decidió no copiar ninguna habilidad.`;
        }
      } else {
        informeAccion = resultadoHabilidad;
      }
    }

    this.#presentador.mostrarInformeDeAccion(informeAccion);
    await this.#presentador.pausaDramatica();
    this.#turnoActual = 1 - this.#turnoActual;
  }

  /**
   * Verifica si el combate debe terminar (si alguno de los personajes ha muerto).
   * @returns {boolean} - True si el combate ha terminado, false en caso contrario.
   */
  verificarFin() {
    return !this.#personaje1.estaVivo || !this.#personaje2.estaVivo;
  }

  /**
   * Anuncia el ganador del combate.
   */
  async terminar() {
    const ganador = this.#personaje1.estaVivo
      ? this.#personaje1
      : this.#personaje2;

    const jugarOtraVez = await this.#presentador.mostrarGanador(ganador);

    // Opcional: reiniciar el juego si el usuario quiere
    if (jugarOtraVez) {
      // Aquí podrías reiniciar los personajes o crear nuevos
      console.log("¡Reiniciando el juego!");
      // Reiniciar vida de los personajes
      this.#personaje1.vida = this.#personaje1.vidaMaxima;
      this.#personaje2.vida = this.#personaje2.vidaMaxima;
      this.#turnoActual = 0;

      // Reiniciar cooldowns si es necesario
      if (this.#personaje1.reiniciarCooldowns) {
        this.#personaje1.reiniciarCooldowns();
      }
      if (this.#personaje2.reiniciarCooldowns) {
        this.#personaje2.reiniciarCooldowns();
      }

      await this.iniciar();
    }
  }
}
