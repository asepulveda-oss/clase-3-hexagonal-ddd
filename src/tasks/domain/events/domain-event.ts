/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Events)
 * 📄 ARCHIVO: domain-event.ts
 * 🎯 RESPONSABILIDAD: contrato base de TODO evento de dominio. Un evento de
 *    dominio es un HECHO DEL PASADO, ya ocurrido e inmutable ("la tarea fue
 *    completada"). Por eso los nombres van en pretérito.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Importar @nestjs/event-emitter ni nada de infraestructura. El dominio
 *     define QUÉ pasó; la infraestructura decide CÓMO se publica.
 *   - Ser mutable: un hecho del pasado no cambia.
 *
 * 💡 POR QUÉ:
 *   - Esto NO existía en la base de la Clase 2: cuando una tarea se completaba,
 *     no había forma limpia de avisarle a otros módulos (mandar mail, métricas,
 *     log de auditoría) sin acoplar el use case a esos efectos.
 *   - Con Domain Events, el agregado solo REGISTRA "esto pasó" y un publisher
 *     desacoplado lo reparte. El dominio no sabe quién escucha.
 *
 * Cada evento define su `eventName` (clave estable para el bus) y un `occurredOn`.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export abstract class DomainEvent {
  /** Momento exacto en que ocurrió el hecho. */
  public readonly occurredOn: Date;

  constructor(occurredOn: Date = new Date()) {
    this.occurredOn = occurredOn;
  }

  /** Clave estable del evento (la usa el publisher como nombre del canal). */
  abstract eventName(): string;
}
