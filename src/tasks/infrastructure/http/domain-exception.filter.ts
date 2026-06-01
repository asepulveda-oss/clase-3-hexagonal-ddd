/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (HTTP)
 * 📄 ARCHIVO: domain-exception.filter.ts
 * 🎯 RESPONSABILIDAD: TRADUCIR los errores de dominio (DomainError) a respuestas
 *    HTTP con el status code adecuado. Es el ÚNICO lugar donde el negocio se
 *    conecta con el protocolo HTTP.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener reglas de negocio. Solo MAPEA tipo de error → status code.
 *   - Filtrarse hacia el dominio o la application layer.
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 (referencia) esto era DEUDA INTENCIONAL: los errores de
 *     dominio explotaban como HTTP 500. En la CLASE 3 los traducimos:
 *       TaskNotFoundError / SubtaskNotFoundError      → 404
 *       TaskTitleRequiredError / DueDateInPastError   → 400
 *       InvalidTaskStatusTransitionError              → 409 (conflicto de estado)
 *       PendingSubtasksError                          → 409 (invariante violada)
 *   - Gracias a la superclase DomainError, capturamos TODOS de un golpe con
 *     @Catch(DomainError) y decidimos el status según el tipo concreto.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from '../../domain/errors/domain.error';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { SubtaskNotFoundError } from '../../domain/errors/subtask-not-found.error';
import { TaskTitleRequiredError } from '../../domain/errors/task-title-required.error';
import { DueDateInPastError } from '../../domain/errors/due-date-in-past.error';
import { InvalidTaskStatusTransitionError } from '../../domain/errors/invalid-task-status-transition.error';
import { PendingSubtasksError } from '../../domain/errors/pending-subtasks.error';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = this.mapToStatus(error);

    response.status(status).json({
      statusCode: status,
      error: error.name,
      message: error.message,
    });
  }

  private mapToStatus(error: DomainError): number {
    if (
      error instanceof TaskNotFoundError ||
      error instanceof SubtaskNotFoundError
    ) {
      return HttpStatus.NOT_FOUND; // 404
    }
    if (
      error instanceof TaskTitleRequiredError ||
      error instanceof DueDateInPastError
    ) {
      return HttpStatus.BAD_REQUEST; // 400
    }
    if (
      error instanceof InvalidTaskStatusTransitionError ||
      error instanceof PendingSubtasksError
    ) {
      return HttpStatus.CONFLICT; // 409
    }
    // Cualquier otro error de dominio no contemplado: 422 (regla violada).
    return HttpStatus.UNPROCESSABLE_ENTITY;
  }
}
