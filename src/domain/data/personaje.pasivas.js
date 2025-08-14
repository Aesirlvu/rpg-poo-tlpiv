import {
  PielGruesa,
  VistaAguda,
  VenenoPersistente,
  Resolucion,
  Adaptable,
} from "../components/pasivas.js";

/**
 * Este archivo centraliza la asignación de pasivas innatas a cada clase de personaje.
 * Sigue el mismo patrón que stats_personajes.js y habilidades_personajes.js.
 */
export const pasivas_personajes = {
  oso: [PielGruesa],
  aguila: [VistaAguda],
  serpiente: [VenenoPersistente],
  tortuga: [Resolucion],
  camaleon: [Adaptable],
};
