import prisma from "../prisma";
import * as labelRepository from "../repositories/labelRepository";
import * as taskRepository from "../repositories/taskRepository";
import { NotFoundError, ValidationError } from "../utils/errors";
import { cache } from "../utils/cache";

export async function createLabel(data: { name: string; color?: string }) {
  if (!data.name) {
    throw new ValidationError("Label name is required");
  }
  return labelRepository.create(data);
}

export async function getLabels() {
  return labelRepository.findAll();
}

export async function getLabelsForTask(taskId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  return cache.getOrSet(`task:${taskId}:labels`, () =>
    labelRepository.findByTask(taskId),
  );
}

export async function addLabelToTask(taskId: string, labelId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  const label = await labelRepository.findById(labelId);
  if (!label) throw new NotFoundError("Label not found");

  const result = await labelRepository.addToTask(taskId, labelId);
  cache.delete(`task:${taskId}:labels`);
  return result;
}

export async function removeLabelFromTask(taskId: string, labelId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  await prisma.$transaction(async (tx) => {
    await tx.taskLabel.deleteMany({ where: { taskId, labelId } });
  });

  cache.delete(`task:${taskId}:labels`);
}
