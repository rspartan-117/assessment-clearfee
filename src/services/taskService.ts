import * as taskRepository from "../repositories/taskRepository";
import * as projectRepository from "../repositories/projectRepository";
import * as userRepository from "../repositories/userRepository";
import * as notificationService from "./notificationService";
import * as taskDependencyService from "./taskDependencyService";
import { NotFoundError, ValidationError, ConflictError } from "../utils/errors";

const VALID_TRANSITIONS: Record<string, string[]> = {
  todo: ["in_progress"],
  in_progress: ["done", "todo"],
  done: ["todo"],
};

export async function createTask(
  projectId: string,
  data: {
    title: string;
    description?: string;
    priority?: number;
    dueDate?: Date;
    assigneeId?: string;
  },
) {
  if (!data.title) {
    throw new ValidationError("Task title is required");
  }

  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError("Project not found");

  if (data.assigneeId) {
    const user = await userRepository.findById(data.assigneeId);
    if (!user) throw new NotFoundError("Assignee not found");
  }

  const task = await taskRepository.create({
    ...data,
    priority: data.priority ?? 0,
    projectId,
  });

  if (data.assigneeId) {
    notificationService.trackAssignment(data.assigneeId, task.id);
  }

  return task;
}

export async function getTasksByProject(
  projectId: string,
  filters: {
    status?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: number | string;
    limit?: number | string;
  },
) {
  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError("Project not found");

  return taskRepository.findByProject(projectId, filters);
}

export async function getTaskById(id: string) {
  const task = await taskRepository.findById(id);
  if (!task) throw new NotFoundError("Task not found");
  return task;
}

export async function getMyTasks(userId: string) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError("User not found");

  const trackedTaskIds = notificationService.getTrackedTasks(userId);
  if (trackedTaskIds.length > 0) {
    return taskRepository.findByIds(trackedTaskIds);
  }

  return taskRepository.findByAssignee(userId);
}

export async function updateTask(
  id: string,
  data: {
    title?: string;
    description?: string;
    priority?: number;
    dueDate?: Date;
  },
) {
  const task = await taskRepository.findById(id);
  if (!task) throw new NotFoundError("Task not found");

  return taskRepository.update(id, data);
}

export async function updateTaskStatus(id: string, status: string) {
  const task = await taskRepository.findById(id);
  if (!task) throw new NotFoundError("Task not found");

  const allowedTransitions = VALID_TRANSITIONS[task.status];
  if (!allowedTransitions || !allowedTransitions.includes(status)) {
    throw new ValidationError(
      `Cannot transition from ${task.status} to ${status}`,
    );
  }

  if (status === "in_progress") {
    const blocked = await taskDependencyService.isBlocked(id);
    if (blocked) {
      throw new ValidationError(
        "Cannot start task: it is blocked by unfinished dependencies",
      );
    }
  }

  return taskRepository.update(id, { status });
}

export async function assignTask(taskId: string, assigneeId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  if (task.assigneeId) throw new ConflictError("Task is already assigned");

  const user = await userRepository.findById(assigneeId);
  if (!user) throw new NotFoundError("User not found");

  const updated = await taskRepository.update(taskId, { assigneeId });
  notificationService.trackAssignment(assigneeId, taskId);

  return updated;
}

export async function reassignTask(taskId: string, newAssigneeId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  const user = await userRepository.findById(newAssigneeId);
  if (!user) throw new NotFoundError("User not found");

  if (task.assigneeId) {
    notificationService.untrackAssignment(task.assigneeId, taskId);
  }

  const [updated] = await Promise.all([
    taskRepository.update(taskId, { assigneeId: newAssigneeId }),
    notificationService.createNotification({
      userId: newAssigneeId,
      type: "task_assigned",
      message: `You have been assigned to task: ${task.title}`,
      entityType: "task",
      entityId: taskId,
    }),
  ]);

  notificationService.trackAssignment(newAssigneeId, taskId);

  return updated;
}

export async function deleteTask(id: string) {
  const task = await taskRepository.findById(id);
  if (!task) throw new NotFoundError("Task not found");

  if (task.assigneeId) {
    notificationService.untrackAssignment(task.assigneeId, id);
  }

  return taskRepository.remove(id);
}
