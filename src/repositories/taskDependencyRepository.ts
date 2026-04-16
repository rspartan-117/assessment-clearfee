import prisma from "../prisma";

export async function create(data: { blockerId: string; blockedId: string }) {
  return prisma.taskDependency.create({
    data,
    include: { blocker: true, blocked: true },
  });
}

export async function remove(blockerId: string, blockedId: string) {
  return prisma.taskDependency.deleteMany({
    where: { blockerId, blockedId },
  });
}

export async function findBlockersForTask(taskId: string) {
  return prisma.taskDependency.findMany({
    where: { blockedId: taskId },
    include: { blocker: true },
  });
}

export async function findDependentsOfTask(taskId: string) {
  return prisma.taskDependency.findMany({
    where: { blockerId: taskId },
    include: { blocked: true },
  });
}

export async function findAll() {
  return prisma.taskDependency.findMany({
    include: { blocker: true, blocked: true },
  });
}

export async function findByBlockerAndBlocked(
  blockerId: string,
  blockedId: string,
) {
  return prisma.taskDependency.findUnique({
    where: { blockerId_blockedId: { blockerId, blockedId } },
  });
}
