import { Interfaz } from "./src/cli/interfaz.js";
import { Combate } from "./src/game/combate.js";
import {
  Oso,
  Serpiente,
  Aguila,
  Tortuga,
  Camaleon,
} from "./src/domain/index.js";
import { Item } from "./src/domain/entities/item.js";
import * as Pasivas from "./src/domain/components/pasivas.js";
import chalk from "chalk";

const personajesDisponibles = {
  1: { nombre: "Oso", clase: Oso },
  2: { nombre: "Serpiente", clase: Serpiente },
  3: { nombre: "Aguila", clase: Aguila },
  4: { nombre: "Tortuga", clase: Tortuga },
  5: { nombre: "Camaleon", clase: Camaleon },
};

// --- Base de Datos de Items ---
const itemsDisponibles = [
  new Item("Espada Corta", "+5 de Ataque.", { ataque: 5 }),
  new Item("Escudo de Roble", "+8 de Defensa.", { defensa: 8 }),
  new Item("Amuleto de Vitalidad", "+20 de Vida.", { vida: 20 }),
  new Item("Botas Ligeras", "+5 de Agilidad.", { agilidad: 5 }),
  new Item("Amuleto del Crítico", "Otorga la pasiva 'Vista Aguda'.", {}, [
    Pasivas.VistaAguda,
  ]),
  new Item(
    "Coraza de Golem",
    "Otorga la pasiva 'Piel Gruesa'.",
    { defensa: 2 },
    [Pasivas.PielGruesa]
  ),
];

async function seleccionarPersonaje(interfaz, jugadorNumero) {
  let personajeSeleccionado = null;
  while (!personajeSeleccionado) {
    console.clear();
    console.log(`Elige el luchador para el Jugador ${jugadorNumero}:`);
    for (const key in personajesDisponibles) {
      console.log(`${key}. ${personajesDisponibles[key].nombre}`);
    }

    const eleccion = await interfaz.preguntar(
      "Ingresa el número de tu elección: "
    );
    const personajeElegido = personajesDisponibles[eleccion];

    if (personajeElegido) {
      personajeSeleccionado = new personajeElegido.clase();
    } else {
      console.log("¡Opción inválida! Por favor, elige un número de la lista.");
      await interfaz.pausaDramatica();
    }
  }
  return personajeSeleccionado;
}

async function faseDeEquipamiento(personaje, interfaz) {
  itemsDisponibles.forEach((item) => {
    // Evitar duplicados si se reinicia el juego
    if (
      !personaje.inventario.items.includes(item) &&
      !personaje.inventario.itemsEquipados.includes(item)
    ) {
      personaje.inventario.agregar(item);
    }
  });

  let continuar = false;
  while (!continuar) {
    console.clear();
    await interfaz.mostrarEstadisticasDetalladas(personaje);

    const MAX_ITEMS_EQUIPADOS = 2;
    let opciones = [];

    if (personaje.inventario.itemsEquipados.length >= MAX_ITEMS_EQUIPADOS) {
      // --- MENÚ CUANDO ESTÁ LLENO ---
      console.log(chalk.yellow("Inventario de equipo lleno."));
      opciones.push({ name: "desequipar", message: "Desequipar un item" });
      opciones.push({ name: "continuar", message: "Continuar al combate" });

      const eleccion = await interfaz.preguntarConOpciones(
        "Elige una acción:",
        opciones
      );

      if (eleccion === "continuar") {
        continuar = true;
      } else if (eleccion === "desequipar") {
        // Sub-menú para desequipar
        const itemsAdesequipar = personaje.inventario.itemsEquipados.map(
          (item, index) => ({
            name: index,
            message: `Desequipar ${item.nombre}`,
          })
        );
        itemsAdesequipar.push({ name: "volver", message: "Volver atrás" });

        const itemIndex = await interfaz.preguntarConOpciones(
          "¿Qué item quieres desequipar?",
          itemsAdesequipar
        );
        if (itemIndex !== "volver") {
          personaje.desequiparItem(itemIndex);
        }
      }
    } else {
      // --- MENÚ NORMAL (CUANDO HAY ESPACIO) ---
      const itemsNoEquipados = personaje.inventario.items;
      opciones = itemsNoEquipados.map((item, index) => ({
        name: index,
        message: `Equipar ${item.nombre} (${item.descripcion})`,
      }));

      // Opción para desequipar si hay algo equipado
      if (personaje.inventario.itemsEquipados.length > 0) {
        opciones.push({ name: "desequipar", message: "Desequipar un item" });
      }
      opciones.push({ name: "continuar", message: "Continuar al combate" });

      const eleccion = await interfaz.preguntarConOpciones(
        "Elige un item para equipar o una acción:",
        opciones
      );

      if (eleccion === "continuar") {
        continuar = true;
      } else if (eleccion === "desequipar") {
        const itemsAdesequipar = personaje.inventario.itemsEquipados.map(
          (item, index) => ({
            name: index,
            message: `Desequipar ${item.nombre}`,
          })
        );
        itemsAdesequipar.push({ name: "volver", message: "Volver atrás" });

        const itemIndex = await interfaz.preguntarConOpciones(
          "¿Qué item quieres desequipar?",
          itemsAdesequipar
        );
        if (itemIndex !== "volver") {
          personaje.desequiparItem(itemIndex);
        }
      } else {
        personaje.equiparItem(eleccion);
      }
    }
    if (!continuar) {
      await interfaz.pausaDramatica();
    }
  }
}

async function iniciarJuego() {
  const interfaz = new Interfaz();
  console.clear();

  const personaje1 = await seleccionarPersonaje(interfaz, 1);
  await interfaz.mostrarPersonajeSeleccionado(personaje1);
  await interfaz.pausaDramatica();
  await faseDeEquipamiento(personaje1, interfaz);

  const personaje2 = await seleccionarPersonaje(interfaz, 2);
  await interfaz.mostrarPersonajeSeleccionado(personaje2);
  await interfaz.pausaDramatica();
  await faseDeEquipamiento(personaje2, interfaz);

  const combate = new Combate(personaje1, personaje2, interfaz);

  try {
    await combate.iniciar();
  } catch (error) {
    console.error("Error durante el combate:", error);
  } finally {
    interfaz.cerrar();
  }
}

iniciarJuego().catch(console.error);
