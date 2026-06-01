/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: pending-subtasks.error.ts
 * 🎯 RESPONSABILIDAD: error de la INVARIANTE ESTRELLA de la Clase 3 — no se
 *    puede completar una tarea si tiene subtareas pendientes (completed=false).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer HTTP. El filtro lo mapeará a 409.
 *
 * 💡 POR QUÉ:
 *   - Esta regla NO existía en el dominio de la referencia (que ni siquiera
 *     tenía subtareas). Es la invariante que mejor demuestra la potencia del
 *     agregado rico: para verificarla se necesitan VARIOS campos a la vez
 *     (el estado de TODAS las subtareas), y eso solo lo puede garantizar el
 *     agregado, que es el dueño de su consistencia.
 *   - La lanza Task.complete() ANTES de tocar el estado.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain.error';

export class PendingSubtasksError extends DomainError {
  constructor() {
    super('No se puede completar una tarea con subtareas pendientes');
  }
}
