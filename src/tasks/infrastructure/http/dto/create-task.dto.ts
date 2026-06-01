/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (HTTP)
 * 📄 ARCHIVO: create-task.dto.ts
 * 🎯 RESPONSABILIDAD: DTO de entrada para POST /tasks. Validación TEMPRANA del
 *    request con class-validator (rechaza basura en el borde).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Vivir en el dominio. class-validator/class-transformer son librerías de
 *     borde (adaptador HTTP). El dominio NUNCA las importa.
 *
 * 💡 POR QUÉ:
 *   - La validación del DTO y la del dominio coexisten a propósito: el DTO
 *     rechaza requests mal formados antes de entrar; las reglas "verdaderas"
 *     (título no vacío, fecha no pasada) viven en los Value Objects. Si un
 *     request pasa el DTO pero viola una invariante, el agregado igual la
 *     atrapa y el filtro la traduce a 400/409.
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

export class CreateTaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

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
