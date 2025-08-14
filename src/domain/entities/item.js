export class Item {
  constructor(nombre, descripcion, bonos = {}, efectos = []) {
    this.nombre = nombre;
    this.descripcion = descripcion;
    this.bonos = bonos;
    this.efectos = efectos; // Array de "estrategias" o "componentes"
  }
}
