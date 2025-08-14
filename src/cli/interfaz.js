import enquirer from "enquirer";
import chalk from "chalk";

const { Select, Input, Confirm } = enquirer;

export class Interfaz {
  constructor() {}

  mostrarBienvenida(p1, p2) {
    console.clear();
    console.log(
      chalk.red.bold(`
╔════════════════════════════════════════════════════════════════╗
║                    ⚔️  COMBATE A MUERTE  ⚔️                     ║
╚════════════════════════════════════════════════════════════════╝
`)
    );
    console.log(
      chalk.cyan(`
    ${chalk.yellow.bold(p1.nombre)} ${chalk.gray("(Vida:")} ${chalk.green(
        p1.vidaMaxima
      )}${chalk.gray(")")}                          ${chalk.red(
        "VS"
      )}                          ${chalk.yellow.bold(p2.nombre)} ${chalk.gray(
        "(Vida:"
      )} ${chalk.green(p2.vidaMaxima)}${chalk.gray(")")}
`)
    );
    console.log(chalk.gray("═".repeat(70)));
  }

  async mostrarTurno(personaje) {
    console.log(
      "\n" + chalk.blue.bold(`┌─ TURNO DE ${personaje.nombre.toUpperCase()} ─┐`)
    );
    const barraVida = this.#crearBarraVidaColorida(personaje);

    // --- LÍNEAS MEJORADAS ---
    const statsInfo =
      `Atq: ${chalk.red(personaje.ataque)} | ` +
      `Def: ${chalk.blue(personaje.defensa)} | ` +
      `Agi: ${chalk.green(personaje.agilidad)}`;

    console.log(
      chalk.white(
        `│ Vida: ${barraVida} ${chalk.bold.white(
          Math.ceil(personaje.vida)
        )}/${chalk.gray(personaje.vidaMaxima)} │`
      )
    );
    console.log(chalk.white(`│ Stats: ${statsInfo} │`));
    // --- FIN DE LÍNEAS MEJORADAS ---

    console.log(
      chalk.blue.bold("└" + "─".repeat(25 + personaje.nombre.length) + "┘")
    );
  }

  mostrarBannerDeTurno(personaje) {
    const banner = `\n${chalk.bgBlue.white.bold(
      ` TURNO DE ${personaje.nombre.toUpperCase()} `
    )}\n${chalk.blue("█".repeat(15 + personaje.nombre.length))}`;
    console.log(banner);
  }

  mostrarInformeDeAccion(informe) {
    if (informe) {
      console.log(chalk.magenta(`\n📋 ${informe}`));
    }
  }

  async preguntarConOpciones(pregunta, opciones) {
    const prompt = new Select({
      name: "opcion",
      message: chalk.yellow.bold(pregunta),
      choices: opciones,
      styles: {
        primary: chalk.cyan,
        success: chalk.green,
        warning: chalk.yellow,
        danger: chalk.red,
        dark: chalk.gray,
        disabled: chalk.gray.strikethrough,
      },
      symbols: {
        indicator: chalk.cyan.bold("❯"),
        pointer: chalk.cyan.bold("►"),
      },
    });
    try {
      return await prompt.run();
    } catch (error) {
      console.log(chalk.red("\n\n🚪 Saliendo del juego..."));
      process.exit(0);
    }
  }

  async mostrarEstadisticasDetalladas(personaje) {
    console.log(chalk.cyan.bold(`\n📊 Estadísticas de ${personaje.nombre}:`));
    console.log(chalk.cyan("─".repeat(40)));

    const barraVida = this.#crearBarraVidaColorida(personaje);
    console.log(
      ` Vida     : ${barraVida} ${Math.ceil(personaje.vida)}/${
        personaje.vidaMaxima
      }`
    );
    console.log(
      ` Ataque   : ${chalk.red(personaje.ataque)} (Base: ${
        personaje.statsBase.ataque
      })`
    );
    console.log(
      ` Defensa  : ${chalk.blue(personaje.defensa)} (Base: ${
        personaje.statsBase.defensa
      })`
    );
    console.log(
      ` Agilidad : ${chalk.green(personaje.agilidad)} (Base: ${
        personaje.statsBase.agilidad
      })`
    );

    const efectosPasivos = personaje._getTodosLosEfectos();
    if (efectosPasivos.length > 0) {
      console.log(chalk.white.bold("\n--- Pasivas Activas ---"));
      efectosPasivos.forEach((p) =>
        console.log(` ✨ ${p.nombre}: ${chalk.gray(p.descripcion)}`)
      );
    }

    const equipados = personaje.inventario.itemsEquipados;
    if (equipados.length > 0) {
      console.log(chalk.white.bold("\n--- Equipo ---"));
      equipados.forEach((e) => console.log(` 🛡️  ${e.nombre}`));
    }
    console.log(chalk.cyan("─".repeat(40) + "\n"));
  }

  async obtenerAccionDelUsuario(atacante, defensor) {
    const opciones = [
      {
        name: "atacar",
        message: "⚔️  Atacar (Ataque básico)",
        value: "atacar",
      },
      {
        name: "habilidad",
        message: "✨ Usar Habilidad",
        value: "habilidad",
        disabled:
          !atacante.habilidades || atacante.habilidades.length === 0
            ? "(Sin habilidades)"
            : false,
      },
    ];

    const accion = await this.preguntarConOpciones(
      `${atacante.nombre}, ¿qué acción deseas realizar?`,
      opciones
    );

    if (accion === "atacar") {
      return { accion: "atacar", objetivo: defensor };
    }
    if (accion === "habilidad") {
      return await this.#seleccionarHabilidad(atacante, defensor);
    }
  }

  async #seleccionarHabilidad(atacante, defensor) {
    const habilidadesDisponibles = atacante.habilidades.map((h, index) => {
      const disponible = h.cooldownActual === 0;
      const estado = disponible ? chalk.green("✅") : chalk.red("⏳");
      const cooldown =
        h.cooldownActual > 0
          ? chalk.red(`(Enfriamiento: ${h.cooldownActual} turnos)`)
          : chalk.green("(Disponible)");

      return {
        name: index,
        message: `${estado} ${h.nombre} - ${cooldown}`,
        disabled: !disponible ? "Habilidad en enfriamiento" : false,
      };
    });

    habilidadesDisponibles.push({
      name: "volver",
      message: chalk.gray("← Volver al menú anterior"),
    });

    const seleccion = await this.preguntarConOpciones(
      "Selecciona una habilidad:",
      habilidadesDisponibles
    );

    let habilidadIndex;

    if (typeof seleccion === "number") {
      habilidadIndex = seleccion;
    } else {
      habilidadIndex = habilidadesDisponibles.findIndex(
        (h) => h.name === seleccion
      );
      if (habilidadIndex === -1) {
        console.log("Habilidad no encontrada.");
      }
    }

    if (seleccion === "volver") {
      return await this.obtenerAccionDelUsuario(atacante, defensor);
    }

    return {
      accion: "habilidad",
      objetivo: defensor,
      habilidadIndex: habilidadIndex,
    };
  }

  async seleccionarHabilidadDeOponente(oponente) {
    console.log(chalk.cyan(`\nCopiando habilidad de ${oponente.nombre}...`));

    const habilidadesOponente = oponente.habilidades.map((h, index) => ({
      name: index,
      message: `${h.nombre} (Poder: ${h.poder || 0})`,
    }));

    if (habilidadesOponente.length === 0) {
      return -1; // No hay nada que copiar
    }

    habilidadesOponente.push({ name: "cancelar", message: "Cancelar copia" });

    const seleccion = await this.preguntarConOpciones(
      "¿Qué habilidad deseas copiar?",
      habilidadesOponente
    );

    let habilidadOponenteIndex;

    if (typeof seleccion === "number") {
      habilidadOponenteIndex = seleccion;
    } else {
      habilidadOponenteIndex = habilidadesOponente.findIndex(
        (h) => h.name === seleccion
      );
      if (habilidadOponenteIndex === -1) {
        console.log("Habilidad no encontrada.");
      }
    }

    return habilidadOponenteIndex;
  }

  async mostrarGanador(ganador) {
    console.log(
      chalk.green.bold(`
╔════════════════════════════════════════════════════════════════╗
║                    🏆 COMBATE TERMINADO 🏆                     ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║              El ganador es... ¡${ganador.nombre}!                ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
`)
    );
  }

  #crearBarraVidaColorida(personaje) {
    const porcentaje = Math.max(0, personaje.vida / personaje.vidaMaxima);
    const llenos = Math.round(porcentaje * 20);
    const vacios = 20 - llenos;

    let color;
    if (porcentaje > 0.6) color = chalk.green;
    else if (porcentaje > 0.3) color = chalk.yellow;
    else color = chalk.red;

    return `[${color("█".repeat(llenos))}${chalk.gray("░".repeat(vacios))}]`;
  }

  async pausaDramatica(
    mensaje = "Presiona Enter para continuar...",
    tiempo = 0
  ) {
    if (tiempo > 0) {
      await new Promise((resolve) => setTimeout(resolve, tiempo));
    }
    const prompt = new Input({
      message: chalk.gray(`\n${mensaje}`),
      initial: "",
    });
    try {
      await prompt.run();
    } catch (error) {}
  }

  async preguntar(pregunta) {
    const prompt = new Input({
      message: chalk.gray(pregunta),
      initial: "",
    });
    try {
      return await prompt.run();
    } catch (error) {
      return "";
    }
  }

  cerrar() {}

  async mostrarPersonajeSeleccionado(personaje) {
    console.log(
      chalk.blue.bold(
        `\n--- Has seleccionado a: ${personaje.nombre.toUpperCase()} ---`
      )
    );
    console.log(
      chalk.white(
        `Vida: ${personaje.statsBase.vida} | Ataque: ${personaje.statsBase.ataque} | Defensa: ${personaje.statsBase.defensa} | Agilidad: ${personaje.statsBase.agilidad}`
      )
    );

    if (personaje.pasivasInnatas && personaje.pasivasInnatas.length > 0) {
      console.log(chalk.white.bold("Pasiva Innata:"));
      personaje.pasivasInnatas.forEach((p) =>
        console.log(
          chalk.white(`  - ${p.nombre}: ${chalk.gray(p.descripcion)}`)
        )
      );
    }
    if (personaje.habilidades && personaje.habilidades.length > 0) {
      console.log(chalk.white.bold("Habilidades Activas:"));
      personaje.habilidades.forEach((h) => {
        console.log(
          chalk.white(
            `  - ${h.nombre} (Poder: ${h.poder}, Cooldown: ${h.cooldownMaximo})`
          )
        );
      });
    }
    console.log(
      chalk.blue.bold("---------------------------------------------------\n")
    );
  }
}
