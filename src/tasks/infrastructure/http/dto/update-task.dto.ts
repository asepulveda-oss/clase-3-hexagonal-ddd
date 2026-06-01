/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (HTTP)
 * 📄 ARCHIVO: update-task.dto.ts
 * 🎯 RESPONSABILIDAD: DTO de entrada para PATCH /tasks/:id (edición parcial).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Incluir `status`. El estado SOLO cambia por los endpoints específicos
 *     /complete y /cancel, que pasan por las reglas del agregado. Permitir
 *     `status` aquí dejaría saltarse las invariantes.
 *
 * 💡 POR QUÉ:
 *   - La arquitectura nos empuja a la decisión correcta: la intención de
 *     "completar" o "cancelar" queda EXPLÍCITA en la URL, no escondida en un
 *     PATCH genérico. (Ya era así en la Clase 2; lo conservamos.)
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TaskPriorityValue } from '../../../domain/value-objects/task-priority.vo';

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsEnum(['low', 'medium', 'high'])
  priority?: TaskPriorityValue;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
