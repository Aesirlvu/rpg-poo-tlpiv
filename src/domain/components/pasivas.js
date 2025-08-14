import chalk from "chalk";

export const PielGruesa = {
  nombre: "Piel Gruesa",
  descripcion: "Reduce todo el daño físico recibido en 2.",
  onRecibirDaño(daño, portador, atacante) {
    console.log(
      chalk.blue(
        `🛡️ [Pasiva] Piel Gruesa de ${portador.nombre} reduce el daño.`
      )
    );
    return Math.max(0, daño - 2);
  },
};

export const VistaAguda = {
  nombre: "Vista Aguda",
  descripcion:
    "Otorga un 15% de probabilidad de asestar un Golpe Crítico (daño x1.5).",
  onRealizarAtaque(daño, portador, objetivo) {
    if (Math.random() < 0.15) {
      console.log(
        chalk.yellow.bold(`✨ ¡GOLPE CRÍTICO de ${portador.nombre}! ✨`)
      );
      return daño * 1.5;
    }
    return daño;
  },
};

export const VenenoPersistente = {
  nombre: "Veneno Persistente",
  descripcion: "El veneno aplicado dura 1 turno adicional.",
  onAplicarVeneno(duracion, portador, objetivo) {
    return duracion + 1;
  },
};

export const Adaptable = {
  nombre: "Adaptable",
  descripcion:
    "Al inicio del combate, copia un 20% de una estadística aleatoria del oponente.",
  onInicioCombate(portador, oponente) {
    const stats = ["ataque", "defensa", "agilidad"];
    const statRobada = stats[Math.floor(Math.random() * stats.length)];

    // El bono se guarda en una propiedad temporal del personaje para que los getters lo usen
    portador.bonosTemporales = portador.bonosTemporales || {};
    portador.bonosTemporales[statRobada] = Math.floor(
      oponente.statsBase[statRobada] * 0.2
    );

    console.log(
      chalk.magenta.bold(
        `🦎 [Pasiva] ${portador.nombre} se adapta y copia ${portador.bonosTemporales[statRobada]} puntos de ${statRobada} de ${oponente.nombre}!`
      )
    );
  },
};

export const Resolucion = {
  nombre: "Resolución",
  descripcion:
    "Aumenta la defensa en 10 cuando la vida está por debajo del 25%.",
  onRecibirDaño(daño, portador) {
    if (portador.vida <= portador.vidaMaxima * 0.25) {
      console.log(
        chalk.green.bold(
          `🐢 [Pasiva] ¡Resolución de ${portador.nombre} activada!`
        )
      );
      // Esto es un ejemplo de un efecto condicional. Se gestiona en el getter de defensa.
    }
    return daño; // No modifica el daño directamente, la defensa aumentada lo hará.
  },
};
