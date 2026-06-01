/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Events)
 * 📄 ARCHIVO: event-emitter-domain-event.publisher.ts
 * 🎯 RESPONSABILIDAD: ADAPTADOR concreto del puerto DomainEventPublisher usando
 *    @nestjs/event-emitter. Toma los eventos de dominio drenados por el use case
 *    y los emite por el bus interno, donde los handlers los escuchan.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener reglas de negocio ni decidir QUÉ pasó (eso lo hace el agregado).
 *   - Filtrarse al dominio: el dominio solo conoce el puerto, no este adaptador.
 *
 * 💡 POR QUÉ:
 *   - Es la pieza que materializa "el dominio avisa, la infraestructura reparte".
 *     Usamos el `eventName()` de cada evento como nombre del canal. Si mañana
 *     reemplazamos el EventEmitter por Kafka/RabbitMQ, solo cambia este archivo
 *     y la línea del módulo; ni el dominio ni los use cases se enteran.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DomainEventPublisher } from '../../domain/ports/domain-event-publisher.port';
import { DomainEvent } from '../../domain/events/domain-event';

@Injectable()
export class EventEmitterDomainEventPublisher implements DomainEventPublisher {
  constructor(private readonly emitter: EventEmitter2) {}

  async publishAll(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      this.emitter.emit(event.eventName(), event);
    }
  }
}
