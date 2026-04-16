import prisma from "../prisma";

export async function create(data: { name: string }) {
  return prisma.project.create({ data });
}

export async function findAll() {
  return prisma.project.findMany({ orderBy: { createdAt: "desc" } });
}

export async function findById(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: { _count: { select: { tasks: true } } },
  });
}
