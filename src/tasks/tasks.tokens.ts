/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Wiring (raíz del módulo Tasks)
 * 📄 ARCHIVO: tasks.tokens.ts
 * 🎯 RESPONSABILIDAD: tokens de inyección de dependencias (DI) para los PUERTOS.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: referenciar implementaciones concretas. Solo son
 *    claves de DI; el "quién implementa qué" se decide en tasks.module.ts.
 *
 * 💡 POR QUÉ:
 *   - NestJS necesita un "token" para inyectar. Con una CLASE, usa la clase como
 *     token. Pero un PUERTO es una INTERFAZ de TypeScript, y las interfaces se
 *     borran en compilación → no hay token. Solución: un Symbol único por puerto.
 *   - En la Clase 3 hay DOS puertos de salida: el repositorio (ya estaba) y el
 *     publicador de eventos de dominio (NUEVO). Cada uno tiene su token.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY');
export const DOMAIN_EVENT_PUBLISHER = Symbol('DOMAIN_EVENT_PUBLISHER');
