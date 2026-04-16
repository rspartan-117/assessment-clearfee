import prisma from "../prisma";

export async function create(data: { name: string; color?: string }) {
  return prisma.label.create({ data });
}

export async function findAll() {
  return prisma.label.findMany({ orderBy: { name: "asc" } });
}

export async function findById(id: string) {
  return prisma.label.findUnique({ where: { id } });
}

export async function findByTask(taskId: string) {
  const taskLabels = await prisma.taskLabel.findMany({
    where: { taskId },
    include: { label: true },
  });
  return taskLabels.map((tl) => tl.label);
}

export async function addToTask(taskId: string, labelId: string) {
  return prisma.taskLabel.create({
    data: { taskId, labelId },
    include: { label: true },
  });
}

export async function removeFromTask(taskId: string, labelId: string) {
  return prisma.taskLabel.deleteMany({ where: { taskId, labelId } });
}
