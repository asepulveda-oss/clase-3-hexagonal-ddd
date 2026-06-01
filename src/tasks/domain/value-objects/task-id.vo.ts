/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Value Objects)
 * 📄 ARCHIVO: task-id.vo.ts
 * 🎯 RESPONSABILIDAD: Value Object para el identificador de una tarea.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Importar @nestjs/typeorm, class-validator ni nada de infraestructura.
 *   - Exponer un setter (un VO es inmutable).
 *
 * 💡 POR QUÉ — ¿un VO para algo tan simple como un id?
 *
 * Porque hace IMPOSIBLE pasar un string que no sea un id válido por error.
 *   - En la CLASE 2 el id viajaba como `string` suelto:
 *       function findById(id: string) → cualquier string compila.
 *   - Ahora es un Value Object que se valida solo:
 *       function findById(id: TaskId) → el compilador EXIGE un TaskId.
 *
 * Esto se llama "primitive obsession" (Fowler). Resolverlo es uno de los
 * movimientos más rentables del refactor a DDD táctico.
 *
 * 🔑 Características de un VO:
 *   - INMUTABLE (sin setters; `value` es readonly).
 *   - Igualdad por VALOR (dos TaskId con el mismo string son iguales).
 *   - Validación en la factory: si llega algo inválido → error de inmediato.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { validate as uuidValidate } from 'uuid';

export class TaskId {
  // Constructor privado: el único camino para construir un TaskId es la
  // factory fromString(), que SIEMPRE valida. Imposible crear uno inválido.
  private constructor(public readonly value: string) {}

  static fromString(value: string): TaskId {
    if (!uuidValidate(value)) {
      throw new Error(`Invalid TaskId: "${value}" is not a valid UUID`);
    }
    return new TaskId(value);
  }

  equals(other: TaskId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
