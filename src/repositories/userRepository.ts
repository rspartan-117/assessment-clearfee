import prisma from "../prisma";

export async function create(data: { name: string; email: string }) {
  return prisma.user.create({ data });
}

export async function findAll() {
  return prisma.user.findMany({ orderBy: { createdAt: "desc" } });
}

export async function findById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}
