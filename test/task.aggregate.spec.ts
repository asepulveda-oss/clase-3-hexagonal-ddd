/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: task.aggregate.spec.ts
 * 🎯 ROL: Test PURO del agregado Task. Sin Nest. Sin BD. Sin mocks.
 *
 * 📘 EXPLICACIÓN — la joya del modelado:
 *
 * Estos tests son TypeScript puro. Si mañana migrás de NestJS a Express, o de
 * TypeORM a Prisma, siguen igual. Comparalo con la Clase 1/2 anémica: testear
 * "no se puede completar una tarea cancelada" requería armar un módulo de Nest
 * o stubear el repositorio. Acá: crear, mutar, verificar.
 *
 * Cubrimos lo central de la Clase 3:
 *   - Transición inválida (regla 1) con expect(() => ...).toThrow()
 *   - INVARIANTE ESTRELLA de subtareas pendientes (regla 2)
 *   - Acumulación de Domain Events
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Task } from '../src/tasks/domain/task.entity';
import { TaskTitleRequiredError } from '../src/tasks/domain/errors/task-title-required.error';
import { InvalidTaskStatusTransitionError } from '../src/tasks/domain/errors/invalid-task-status-transition.error';
import { PendingSubtasksError } from '../src/tasks/domain/errors/pending-subtasks.error';
import { TaskCompletedEvent } from '../src/tasks/domain/events/task-completed.event';
import { TaskCancelledEvent } from '../src/tasks/domain/events/task-cancelled.event';

describe('Task (agregado)', () => {
  describe('creación', () => {
    it('crea una tarea válida con defaults', () => {
      const task = Task.create({ title: 'Comprar pan' });

      expect(task.title.value).toBe('Comprar pan');
      expect(task.status.value).toBe('pending');
      expect(task.priority.value).toBe('medium');
      expect(task.subtasks).toHaveLength(0);
    });

    it('rechaza título vacío', () => {
      expect(() => Task.create({ title: '   ' })).toThrow(
        TaskTitleRequiredError,
      );
    });
  });

  describe('transiciones de estado (regla 1)', () => {
    it('completa una tarea pendiente', () => {
      const task = Task.create({ title: 'x' });
      task.complete();
      expect(task.status.value).toBe('completed');
    });

    it('RECHAZA completar una tarea cancelada (transición inválida)', () => {
      const task = Task.create({ title: 'x' });
      task.cancel();
      expect(() => task.complete()).toThrow(InvalidTaskStatusTransitionError);
    });

    it('RECHAZA cancelar una tarea completada (transición inválida)', () => {
      const task = Task.create({ title: 'x' });
      task.complete();
      expect(() => task.cancel()).toThrow(InvalidTaskStatusTransitionError);
    });

    it('completar dos veces es idempotente', () => {
      const task = Task.create({ title: 'x' });
      task.complete();
      task.complete();
      expect(task.status.value).toBe('completed');
    });
  });

  describe('INVARIANTE ESTRELLA: subtareas pendientes (regla 2)', () => {
    it('RECHAZA completar si hay una subtarea pendiente', () => {
      const task = Task.create({ title: 'Mudanza' });
      task.addSubtask('Embalar cocina');

      expect(() => task.complete()).toThrow(PendingSubtasksError);
      expect(() => task.complete()).toThrow(
        'No se puede completar una tarea con subtareas pendientes',
      );
      // El estado NO cambió: la invariante protegió al agregado.
      expect(task.status.value).toBe('pending');
    });

    it('PERMITE completar cuando todas las subtareas están completas', () => {
      const task = Task.create({ title: 'Mudanza' });
      task.addSubtask('Embalar cocina');
      task.addSubtask('Embalar living');

      const [s1, s2] = task.subtasks;
      task.completeSubtask(s1.id.value);
      task.completeSubtask(s2.id.value);

      expect(() => task.complete()).not.toThrow();
      expect(task.status.value).toBe('completed');
    });
  });

  describe('Domain Events', () => {
    it('acumula un TaskCompletedEvent al completar', () => {
      const task = Task.create({ title: 'x' });
      task.complete();

      const events = task.pullDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(TaskCompletedEvent);
      // pull deja la lista vacía: no se publica dos veces.
      expect(task.pullDomainEvents()).toHaveLength(0);
    });

    it('acumula un TaskCancelledEvent al cancelar', () => {
      const task = Task.create({ title: 'x' });
      task.cancel();

      const events = task.pullDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(TaskCancelledEvent);
    });
  });
});
