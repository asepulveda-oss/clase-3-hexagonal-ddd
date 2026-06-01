# Clase 3 — DDD táctico + el camino profesional

> Tercera y última clase del taller **NestJS + Arquitectura Hexagonal + DDD**.
> Tomamos la base hexagonal de la **Clase 2** y le sumamos **DDD táctico**:
> agregado rico, Value Objects y Domain Events. Mismo dominio To-Do, mismos
> endpoints, comportamiento idéntico... pero ahora **el dominio protege sus
> invariantes**.

---

## 🌱 El taller en 3 clases

| Clase | Qué agrega | Mensaje |
| --- | --- | --- |
| **Clase 1 — NestJS tradicional** | Controller + Service + Entity TypeORM todo junto. | Funciona, pero las reglas y los frameworks están mezclados. |
| **Clase 2 — Hexagonal base** | Puertos + adaptadores + use cases. Dominio aún anémico. | Separamos *qué* hace la app de *cómo* lo hace. |
| **Clase 3 — DDD táctico** ◀ **estás acá** | Value Objects, agregado rico, Subtask interna, Domain Events, filtro de errores. | Las **reglas viven en el dominio**, no en los use cases. |

---

## 🎯 Qué AÑADE el DDD táctico sobre la base hexagonal

En la Clase 2 ya teníamos hexágono (puertos/adaptadores), pero el dominio era
**anémico**: la entidad era casi un saco de campos y las reglas vivían en los
use cases. La Clase 3 mueve las reglas a donde pertenecen.

| Pieza | En la Clase 2 | En la Clase 3 (DDD táctico) |
| --- | --- | --- |
| **Estado / título / prioridad / fecha** | `string` / `Date` sueltos | **Value Objects** (`TaskStatus`, `TaskTitle`, `TaskPriority`, `DueDate`) que se validan solos |
| **Transición de estado** | `if` en el use case | `TaskStatus.transitionTo()` (regla en el VO) |
| **"No completar cancelada"** | `if (status === 'cancelled') throw` en el use case | `task.complete()` (regla en el agregado) |
| **"No completar con subtareas pendientes"** | no existía | **INVARIANTE ESTRELLA** dentro de `Task.complete()` |
| **Fecha no pasada / `isOverdue`** | `Date` sin reglas | VO `DueDate` (valida al asignar, calcula vencimiento) |
| **Subtareas** | no existían | `Subtask`, **entidad interna** del agregado |
| **Notificar "tarea completada"** | imposible sin acoplar | **Domain Events** + publisher desacoplado |
| **Errores → HTTP** | explotaban como 500 | `DomainExceptionFilter` los traduce (404/400/409) |

### Las 4 invariantes, TODAS dentro del agregado

1. **Transiciones**: `pending → {in_progress, completed, cancelled}`,
   `in_progress → {completed, cancelled}`, `completed`/`cancelled` terminales.
   (VO `TaskStatus.transitionTo()` lanza en transición inválida.)
2. **INVARIANTE ESTRELLA**: `task.complete()` lanza si hay alguna subtarea con
   `completed=false` → *"No se puede completar una tarea con subtareas pendientes"*.
3. **Título no vacío** (VO `TaskTitle`, también para subtareas).
4. **`dueDate` no puede ser pasada** al asignar (VO `DueDate`); `isOverdue` lo
   calcula el dominio.

---

## 🧠 ¿Cuándo aplicar DDD táctico... y cuándo NO?

**Aplicalo cuando:**
- El **dominio tiene reglas no triviales** (invariantes, máquinas de estado,
  cálculos) que deben respetarse SIEMPRE, vengan de donde vengan.
- Las reglas tienden a **duplicarse o filtrarse** (en el DTO, el service, el
  front) y eso ya causó bugs.
- El proyecto es **mediano/largo** y vas a volver a tocarlo: el costo extra de
  VOs/agregados se paga con creces en mantenibilidad y tests.
- Querés **tests de negocio rápidos**, sin BD ni framework.

**NO lo apliques (o aplicá una versión liviana) cuando:**
- Es un **CRUD plano** sin reglas reales (guardar y leer datos): el agregado
  rico solo agrega ceremonia.
- Es un **prototipo o spike** desechable.
- El equipo aún no tiene la base hexagonal interiorizada: meté hexágono primero
  (Clase 2) y DDD táctico después (Clase 3).
- La regla es **una sola y trivial**: un `if` honesto puede ser suficiente.

> Regla práctica: **VOs y agregados se ganan, no se imponen.** Empezá por las
> invariantes que más duelen.

---

## 📁 Estructura

```
src/
├── main.ts                      # ValidationPipe + DomainExceptionFilter globales
├── app.module.ts                # TypeORM (sqlite) + EventEmitterModule + TasksModule
└── tasks/
    ├── tasks.module.ts          # COMPOSITION ROOT: wiring de puertos→adaptadores
    ├── tasks.tokens.ts          # tokens DI (TASK_REPOSITORY, DOMAIN_EVENT_PUBLISHER)
    ├── domain/                  # ❤️ NÚCLEO — sin @nestjs, sin typeorm, sin class-validator
    │   ├── task.entity.ts                 # AGGREGATE ROOT (rico, acumula eventos)
    │   ├── subtask.entity.ts              # entidad INTERNA del agregado
    │   ├── value-objects/
    │   │   ├── task-id.vo.ts
    │   │   ├── task-title.vo.ts
    │   │   ├── task-status.vo.ts          # estados + transiciones
    │   │   ├── task-priority.vo.ts
    │   │   └── due-date.vo.ts             # valida "no pasada" + isOverdue
    │   ├── events/
    │   │   ├── domain-event.ts            # base
    │   │   ├── task-completed.event.ts
    │   │   └── task-cancelled.event.ts
    │   ├── errors/                        # errores de dominio (no saben de HTTP)
    │   │   ├── domain.error.ts
    │   │   ├── invalid-task-status-transition.error.ts
    │   │   ├── pending-subtasks.error.ts  # ⭐ invariante estrella
    │   │   ├── due-date-in-past.error.ts
    │   │   ├── task-title-required.error.ts
    │   │   ├── task-not-found.error.ts
    │   │   └── subtask-not-found.error.ts
    │   └── ports/
    │       ├── task.repository.port.ts
    │       └── domain-event-publisher.port.ts   # puerto de salida (NUEVO)
    ├── application/use-cases/   # orquestan; NO deciden reglas
    │   ├── create-task.use-case.ts
    │   ├── find-all-tasks.use-case.ts
    │   ├── find-task-by-id.use-case.ts
    │   ├── update-task.use-case.ts
    │   ├── complete-task.use-case.ts
    │   ├── cancel-task.use-case.ts
    │   ├── delete-task.use-case.ts
    │   ├── add-subtask.use-case.ts
    │   ├── complete-subtask.use-case.ts
    │   └── remove-subtask.use-case.ts
    └── infrastructure/
        ├── http/
        │   ├── tasks.controller.ts
        │   ├── domain-exception.filter.ts      # traduce errores de dominio→HTTP
        │   └── dto/ (create-task, update-task, create-subtask)
        ├── persistence/
        │   ├── typeorm/ (task + subtask orm-entities, mapper, repo)
        │   └── in-memory/ (in-memory-task.repository.ts)  # para tests
        └── events/
            ├── event-emitter-domain-event.publisher.ts    # adaptador del puerto
            └── task-completed.handler.ts                  # reacciona (logging)
test/
├── task.aggregate.spec.ts          # PURO: transición inválida + invariante estrella
├── due-date.vo.spec.ts             # PURO: VO DueDate
└── complete-task.use-case.spec.ts  # con InMemoryTaskRepository
```

---

## 🔁 Flujo de un Domain Event

```
Task.complete()  ── registra ──▶  TaskCompletedEvent (acumulado en el agregado)
        │
use case  ── persiste ──▶ repositorio
        │
use case  ── drena (pullDomainEvents) y publica ──▶ DomainEventPublisher (puerto)
        │
EventEmitterDomainEventPublisher (adaptador)  ── emit ──▶  bus
        │
TaskCompletedHandler  ── reacciona ──▶  (hoy: logging; mañana: mail, métricas...)
```

El agregado NO conoce el handler. Agregar reacciones = agregar handlers, sin
tocar el dominio ni los use cases.

---

## 🚀 Ejecución

```bash
npm install
npm run start:dev   # http://localhost:3000/tasks
npm test            # corre los specs
```

> SQLite con `synchronize:true` crea las tablas `tasks` y `subtasks` solo.

---

## 📚 Endpoints (idénticos en las 3 clases)

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/tasks` | Crear tarea (`title`, `description?`, `priority?`, `dueDate?`) |
| `GET` | `/tasks` | Listar tareas |
| `GET` | `/tasks/:id` | Obtener una tarea |
| `PATCH` | `/tasks/:id` | Editar `title?`, `description?`, `priority?`, `dueDate?` (**no** `status`) |
| `PATCH` | `/tasks/:id/complete` | Completar (aplica transición + invariante de subtareas) |
| `PATCH` | `/tasks/:id/cancel` | Cancelar |
| `DELETE` | `/tasks/:id` | Eliminar (borra subtareas en cascada) |
| `POST` | `/tasks/:id/subtasks` | Agregar subtarea (`title`) |
| `PATCH` | `/tasks/:id/subtasks/:subtaskId/complete` | Completar subtarea |
| `DELETE` | `/tasks/:id/subtasks/:subtaskId` | Eliminar subtarea |

### Forma de la respuesta JSON

```json
{
  "id": "…",
  "title": "Mudanza",
  "description": null,
  "status": "pending",
  "priority": "medium",
  "dueDate": "2026-06-01T00:00:00.000Z",
  "isOverdue": false,
  "subtasks": [{ "id": "…", "title": "Embalar cocina", "completed": false }],
  "createdAt": "…",
  "updatedAt": "…"
}
```

### Códigos de error (vía `DomainExceptionFilter`)

| Situación | Error de dominio | HTTP |
| --- | --- | --- |
| Tarea/subtarea inexistente | `TaskNotFoundError` / `SubtaskNotFoundError` | `404` |
| Título vacío / fecha pasada | `TaskTitleRequiredError` / `DueDateInPastError` | `400` |
| Transición inválida | `InvalidTaskStatusTransitionError` | `409` |
| Completar con subtareas pendientes | `PendingSubtasksError` | `409` |

---

## 🔬 Ejemplo: test de dominio PURO

Sin Nest, sin BD, sin mocks. Así de directo se prueba la **invariante estrella**:

```ts
import { Task } from '../src/tasks/domain/task.entity';
import { PendingSubtasksError } from '../src/tasks/domain/errors/pending-subtasks.error';

it('RECHAZA completar si hay una subtarea pendiente', () => {
  const task = Task.create({ title: 'Mudanza' });
  task.addSubtask('Embalar cocina');

  expect(() => task.complete()).toThrow(PendingSubtasksError);
  expect(task.status.value).toBe('pending'); // el estado NO cambió
});
```

Comparalo con un proyecto anémico: ahí necesitarías levantar un `TestingModule`
de Nest y stubear el repositorio solo para probar una regla de negocio.

---

## 🧩 Reglas de oro de esta clase

- **Toda mutación pasa por un método del agregado.** Nadie hace
  `task.status = 'completed'` desde fuera (campos privados, solo getters).
- **El dominio NUNCA importa** `@nestjs/*`, `typeorm` ni `class-validator`.
- **Los errores de dominio no saben de HTTP**; el filtro los traduce en el borde.
- **Los eventos se publican DESPUÉS de persistir** ("primero guardo, después aviso").
