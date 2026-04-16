import prisma from "../prisma";

export async function create(data: {
  body: string;
  taskId: string;
  authorId?: string;
}) {
  return prisma.comment.create({
    data,
    include: { author: true },
  });
}

export async function findByTask(taskId: string) {
  return prisma.comment.findMany({
    where: { taskId },
    include: { author: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function findLatestByTask(taskId: string) {
  return prisma.comment.findFirst({
    where: { taskId },
    include: { author: true },
    orderBy: { createdAt: "desc" },
  });
}
