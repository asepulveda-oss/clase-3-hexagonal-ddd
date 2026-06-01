/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: invalid-task-status-transition.error.ts
 * 🎯 RESPONSABILIDAD: error de dominio para transiciones de estado inválidas.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer HTTP. El filtro lo mapeará a 409.
 *
 * 💡 POR QUÉ: lo lanza TaskStatus.transitionTo() cuando alguien intenta algo
 *    como completed → pending o cancelled → completed. La regla está en el VO;
 *    este error solo le pone nombre y datos al fallo.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain.error';

export class InvalidTaskStatusTransitionError extends DomainError {
  constructor(
    public readonly from: string,
    public readonly to: string,
  ) {
    super(`Invalid task status transition: ${from} → ${to}`);
  }
}
