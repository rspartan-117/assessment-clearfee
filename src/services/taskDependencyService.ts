import * as taskDependencyRepository from "../repositories/taskDependencyRepository";
import * as taskRepository from "../repositories/taskRepository";
import { NotFoundError, ValidationError, ConflictError } from "../utils/errors";
import prisma from "../prisma";

export async function addDependency(blockerId: string, blockedId: string) {
  if (blockerId === blockedId) {
    throw new ValidationError("A task cannot block itself");
  }

  const [blocker, blocked] = await Promise.all([
    taskRepository.findById(blockerId),
    taskRepository.findById(blockedId),
  ]);

  if (!blocker) throw new NotFoundError("Blocker task not found");
  if (!blocked) throw new NotFoundError("Blocked task not found");

  const existing = await taskDependencyRepository.findByBlockerAndBlocked(
    blockerId,
    blockedId,
  );
  if (existing) {
    throw new ConflictError("This dependency already exists");
  }

  const wouldCycle = await hasPath(blockedId, blockerId);
  if (wouldCycle) {
    throw new ValidationError(
      "Adding this dependency would create a circular dependency",
    );
  }

  return taskDependencyRepository.create({ blockerId, blockedId });
}

export async function removeDependency(blockerId: string, blockedId: string) {
  const [blocker, blocked] = await Promise.all([
    taskRepository.findById(blockerId),
    taskRepository.findById(blockedId),
  ]);

  if (!blocker) throw new NotFoundError("Blocker task not found");
  if (!blocked) throw new NotFoundError("Blocked task not found");

  return taskDependencyRepository.remove(blockerId, blockedId);
}

export async function getBlockers(taskId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  return taskDependencyRepository.findBlockersForTask(taskId);
}

export async function getDependents(taskId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  return taskDependencyRepository.findDependentsOfTask(taskId);
}

export async function getUnresolvedBlockers(taskId: string) {
  const blockers = await taskDependencyRepository.findBlockersForTask(taskId);
  return blockers.filter((dep) => dep.blocker.status !== "done");
}

export async function isBlocked(taskId: string): Promise<boolean> {
  const unresolved = await getUnresolvedBlockers(taskId);
  return unresolved.length > 0;
}

async function hasPath(fromId: string, toId: string): Promise<boolean> {
  const visited = new Set<string>();
  const queue = [fromId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === toId) return true;
    if (visited.has(current)) continue;
    visited.add(current);

    const deps = await prisma.taskDependency.findMany({
      where: { blockerId: current },
      select: { blockedId: true },
    });

    for (const dep of deps) {
      if (!visited.has(dep.blockedId)) {
        queue.push(dep.blockedId);
      }
    }
  }

  return false;
}
