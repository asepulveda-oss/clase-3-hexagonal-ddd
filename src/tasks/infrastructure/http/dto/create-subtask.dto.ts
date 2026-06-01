/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (HTTP)
 * 📄 ARCHIVO: create-subtask.dto.ts
 * 🎯 RESPONSABILIDAD: DTO de entrada para POST /tasks/:id/subtasks.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: vivir en el dominio. Es validación de borde.
 *
 * 💡 POR QUÉ: las subtareas no existían en la Clase 2, así que este DTO es
 *    nuevo. Solo necesita el título; el id y completed=false los genera el
 *    agregado (Subtask.create).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSubtaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;
}
