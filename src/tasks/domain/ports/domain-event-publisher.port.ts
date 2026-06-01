/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Ports)
 * 📄 ARCHIVO: domain-event-publisher.port.ts
 * 🎯 RESPONSABILIDAD: PUERTO de salida para publicar eventos de dominio. Define
 *    el CONTRATO ("sé publicar estos eventos") sin decir CÓMO.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Mencionar @nestjs/event-emitter, Kafka, RabbitMQ, etc. Eso es detalle de
 *     infraestructura. El puerto es agnóstico.
 *
 * 💡 POR QUÉ:
 *   - El use case drena los eventos del agregado y los entrega a ESTE puerto.
 *     La implementación concreta (EventEmitterDomainEventPublisher) vive en
 *     infraestructura. Si mañana cambiamos a una cola real, el dominio y los
 *     use cases no se enteran: solo cambia el adaptador en el módulo.
 *   - Este es el mismo principio de inversión de dependencias del repositorio,
 *     aplicado ahora a la publicación de eventos.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainEvent } from '../events/domain-event';

export interface DomainEventPublisher {
  publishAll(events: DomainEvent[]): Promise<void>;
}
