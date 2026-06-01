/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (HTTP)
 * 📄 ARCHIVO: tasks.controller.ts
 * 🎯 RESPONSABILIDAD: ADAPTADOR HTTP de entrada. Traduce requests REST a
 *    llamadas de use cases y agregados a JSON plano (toSnapshot()).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener reglas de negocio.
 *   - Devolver el agregado crudo: tiene Value Objects internos (TaskTitle,
 *     TaskStatus, DueDate...) que no son JSON-friendly. Por eso llamamos
 *     task.toSnapshot() en el borde.
 *
 * 💡 POR QUÉ:
 *   - El dominio guarda su forma RICA adentro; el adaptador HTTP la traduce a
 *     una forma PLANA al salir. El snapshot incluye isOverdue (calculado por el
 *     dominio) y la lista de subtareas {id,title,completed}.
 *   - Endpoints idénticos a la Clase 2, MÁS los 3 de subtareas (POST subtask,
 *     PATCH subtask/complete, DELETE subtask).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Task, TaskSnapshot } from '../../domain/task.entity';
import { CreateTaskUseCase } from '../../application/use-cases/create-task.use-case';
import { FindAllTasksUseCase } from '../../application/use-cases/find-all-tasks.use-case';
import { FindTaskByIdUseCase } from '../../application/use-cases/find-task-by-id.use-case';
import { UpdateTaskUseCase } from '../../application/use-cases/update-task.use-case';
import { CompleteTaskUseCase } from '../../application/use-cases/complete-task.use-case';
import { CancelTaskUseCase } from '../../application/use-cases/cancel-task.use-case';
import { DeleteTaskUseCase } from '../../application/use-cases/delete-task.use-case';
import { AddSubtaskUseCase } from '../../application/use-cases/add-subtask.use-case';
import { CompleteSubtaskUseCase } from '../../application/use-cases/complete-subtask.use-case';
import { RemoveSubtaskUseCase } from '../../application/use-cases/remove-subtask.use-case';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CreateSubtaskDto } from './dto/create-subtask.dto';

/** Presenter: del agregado rico al JSON plano que ve el cliente. */
const present = (t: Task): TaskSnapshot => t.toSnapshot();

@Controller('tasks')
export class TasksController {
  constructor(
    private readonly createTask: CreateTaskUseCase,
    private readonly findAllTasks: FindAllTasksUseCase,
    private readonly findTaskById: FindTaskByIdUseCase,
    private readonly updateTask: UpdateTaskUseCase,
    private readonly completeTask: CompleteTaskUseCase,
    private readonly cancelTask: CancelTaskUseCase,
    private readonly deleteTask: DeleteTaskUseCase,
    private readonly addSubtask: AddSubtaskUseCase,
    private readonly completeSubtask: CompleteSubtaskUseCase,
    private readonly removeSubtask: RemoveSubtaskUseCase,
  ) {}

  // ── Tareas ────────────────────────────────────────────────────────────────

  @Post()
  async create(@Body() dto: CreateTaskDto): Promise<TaskSnapshot> {
    const task = await this.createTask.execute({
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
    return present(task);
  }

  @Get()
  async findAll(): Promise<TaskSnapshot[]> {
    const tasks = await this.findAllTasks.execute();
    return tasks.map(present);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<TaskSnapshot> {
    return present(await this.findTaskById.execute(id));
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskSnapshot> {
    const task = await this.updateTask.execute(id, {
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
    return present(task);
  }

  @Patch(':id/complete')
  async complete(@Param('id') id: string): Promise<TaskSnapshot> {
    return present(await this.completeTask.execute(id));
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string): Promise<TaskSnapshot> {
    return present(await this.cancelTask.execute(id));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.deleteTask.execute(id);
  }

  // ── Subtareas (nuevo en la Clase 3) ─────────────────────────────────────────

  @Post(':id/subtasks')
  async addSub(
    @Param('id') id: string,
    @Body() dto: CreateSubtaskDto,
  ): Promise<TaskSnapshot> {
    const task = await this.addSubtask.execute(id, { title: dto.title });
    return present(task);
  }

  @Patch(':id/subtasks/:subtaskId/complete')
  async completeSub(
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
  ): Promise<TaskSnapshot> {
    const task = await this.completeSubtask.execute(id, subtaskId);
    return present(task);
  }

  @Delete(':id/subtasks/:subtaskId')
  async removeSub(
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
  ): Promise<TaskSnapshot> {
    const task = await this.removeSubtask.execute(id, subtaskId);
    return present(task);
  }
}
