import chalk from "chalk";
import { Inventario } from "./inventario.js";

export class Personaje {
  #vida;
  #estaMuerto = false;
  #turnosDeVeneno = 0;

  constructor(
    nombre,
    vida,
    ataque,
    defensa,
    agilidad,
    habilidadesActivas = [],
    pasivasInnatas = []
  ) {
    this.nombre = nombre;
    this.statsBase = { vida, ataque, defensa, agilidad };
    this.habilidades = habilidadesActivas;
    this.pasivasInnatas = pasivasInnatas;
    this.inventario = new Inventario();
    this.bonosTemporales = {}; // Para buffs/debuffs o pasivas como la del Camaleón

    this.#vida = this.vidaMaxima;
    this.#estaMuerto = false;
  }

  // GETTERS DINÁMICOS
  get vidaMaxima() {
    return this.statsBase.vida + this.inventario.getBonoEstadistica("vida");
  }
  get ataque() {
    const bonoTemporal = this.bonosTemporales.ataque || 0;
    return (
      this.statsBase.ataque +
      this.inventario.getBonoEstadistica("ataque") +
      bonoTemporal
    );
  }
  get defensa() {
    let bonoResolucion = 0;
    if (
      this.pasivasInnatas.some((p) => p.nombre === "Resolución") &&
      this.vida <= this.vidaMaxima * 0.25
    ) {
      bonoResolucion = 10;
    }
    const bonoTemporal = this.bonosTemporales.defensa || 0;
    return (
      this.statsBase.defensa +
      this.inventario.getBonoEstadistica("defensa") +
      bonoResolucion +
      bonoTemporal
    );
  }
  get agilidad() {
    const bonoTemporal = this.bonosTemporales.agilidad || 0;
    return (
      this.statsBase.agilidad +
      this.inventario.getBonoEstadistica("agilidad") +
      bonoTemporal
    );
  }

  get vida() {
    return this.#vida;
  }

  get estaVivo() {
    return !this.#estaMuerto;
  }

  // LÓGICA DE COMBATE CON COMPONENTES
  equiparItem(itemIndex) {
    const itemEquipado = this.inventario.equipar(itemIndex);

    // Si se equipó un item y este da vida, curamos al personaje esa cantidad.
    if (itemEquipado && itemEquipado.bonos.vida) {
      this._curarse(itemEquipado.bonos.vida);
      console.log(
        chalk.green(
          `❤️ Tu vida aumenta en ${itemEquipado.bonos.vida} gracias a ${itemEquipado.nombre}.`
        )
      );
    }
  }

  desequiparItem(itemIndex) {
    const itemDesequipado = this.inventario.desequipar(itemIndex);

    if (itemDesequipado && itemDesequipado.bonos.vida) {
      this.#vida = Math.min(this.#vida, this.vidaMaxima);
      console.log(chalk.yellow(`💔 Tu vida máxima se ha reducido.`));
    }
  }

  _getTodosLosEfectos() {
    return [...this.pasivasInnatas, ...this.inventario.getEfectos()];
  }

  atacar(objetivo) {
    let dañoModificado = this.ataque;
    for (const efecto of this._getTodosLosEfectos()) {
      if (efecto.onRealizarAtaque) {
        dañoModificado = efecto.onRealizarAtaque(
          dañoModificado,
          this,
          objetivo
        );
      }
    }
    return objetivo.recibirDaño(dañoModificado, this);
  }

  recibirDaño(cantidad, atacante) {
    let dañoModificado = cantidad;
    let reduccionPorPasivas = 0;

    for (const efecto of this._getTodosLosEfectos()) {
      if (efecto.onRecibirDaño) {
        let dañoAntes = dañoModificado;
        dañoModificado = efecto.onRecibirDaño(dañoModificado, this, atacante);
        reduccionPorPasivas += dañoAntes - dañoModificado;
      }
    }

    if (Math.random() * 200 < this.agilidad) {
      const dañoRoce = Math.max(1, Math.floor(dañoModificado * 0.25));
      this.#vida -= dañoRoce;
      let informe = `${this.nombre} ha evadido el ataque, pero recibe ${dañoRoce} de daño de roce!`;
      if (this.#vida <= 0) this._morir();
      return informe;
    }
    const dañoBruto = dañoModificado;
    const reduccionPorDefensa = this.defensa;
    const dañoFinal = Math.max(1, Math.floor(dañoBruto - reduccionPorDefensa));

    this.#vida -= dañoFinal;

    let informe = `${this.nombre} recibe ${chalk.red.bold(dañoFinal)} de daño.`;
    const detalles = [];
    if (reduccionPorPasivas > 0)
      detalles.push(`-${Math.floor(reduccionPorPasivas)} por pasivas`);
    if (reduccionPorDefensa > 0)
      detalles.push(`-${reduccionPorDefensa} por defensa`);

    if (detalles.length > 0) {
      informe += chalk.gray(
        ` (Daño base: ${Math.floor(cantidad)}, ${detalles.join(", ")})`
      );
    }

    if (this.#vida <= 0) {
      this._morir();
      informe += ` ¡Ha sido derrotado!`;
    }
    return informe;
  }

  _aplicarVeneno() {
    let duracion = 3;
    for (const efecto of this._getTodosLosEfectos()) {
      if (efecto.onAplicarVeneno) {
        duracion = efecto.onAplicarVeneno(duracion, this, null);
      }
    }
    this.#turnosDeVeneno = duracion;
  }

  // MÉTODOS EXISTENTES
  usarHabilidad(objetivo, habilidadIndex) {
    throw new Error("Cada personaje debe implementar su propia habilidad.");
  }
  reducirCooldown() {
    this.habilidades.forEach((h) => {
      if (h.cooldownActual > 0) h.cooldownActual--;
    });
  }
  aplicarEfectosDeEstado() {
    if (this.#turnosDeVeneno > 0) {
      const dañoVeneno = 5;
      this.#vida -= dañoVeneno;
      this.#turnosDeVeneno--;
      if (this.#vida <= 0) this._morir();
      return `${this.nombre} sufre ${dañoVeneno} de daño por veneno.`;
    }
    return "";
  }
  _morir() {
    this.#vida = 0;
    this.#estaMuerto = true;
  }
  _curarse(cantidad) {
    this.#vida = Math.min(this.vidaMaxima, this.#vida + cantidad);
  }
}
