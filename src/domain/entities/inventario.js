import chalk from "chalk";

export class Inventario {
  constructor() {
    this.items = [];
    this.itemsEquipados = [];
  }

  agregar(item) {
    this.items.push(item);
  }

  equipar(itemIndex) {
    const MAX_ITEMS = 2;
    if (this.itemsEquipados.length >= MAX_ITEMS) {
      console.log(
        chalk.red(`\n🚫 No puedes equipar más de ${MAX_ITEMS} items.`)
      );
      return;
    }

    if (itemIndex < 0 || itemIndex >= this.items.length) {
      console.log(`Índice de item inválido: ${itemIndex}`);
      return;
    }
    const [item] = this.items.splice(itemIndex, 1);
    this.itemsEquipados.push(item);
    console.log(chalk.green(`\n✅ ${item.nombre} equipado.`));
    return item;
  }

  // --- NUEVO MÉTODO ---
  desequipar(itemIndex) {
    if (itemIndex < 0 || itemIndex >= this.itemsEquipados.length) {
      console.log("Índice de item inválido para desequipar.");
      return;
    }
    const [item] = this.itemsEquipados.splice(itemIndex, 1);
    this.items.push(item);
    console.log(chalk.yellow(`\n↩️ ${item.nombre} desequipado.`));
    return item;
  }

  getBonoEstadistica(stat) {
    return this.itemsEquipados.reduce((total, item) => {
      return total + (item.bonos[stat] || 0);
    }, 0);
  }

  getEfectos() {
    return this.itemsEquipados.flatMap((item) => item.efectos);
  }
}
