import prisma from "../prisma";

export async function create(data: { name: string }) {
  return prisma.team.create({ data });
}

export async function findAll() {
  return prisma.team.findMany({
    include: { members: { include: { user: true } }, projects: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function findById(id: string) {
  return prisma.team.findUnique({
    where: { id },
    include: { members: { include: { user: true } }, projects: true },
  });
}

export async function addMember(teamId: string, userId: string, role: string = "member") {
  return prisma.teamMember.create({
    data: { teamId, userId, role },
    include: { user: true },
  });
}

export async function removeMember(teamId: string, userId: string) {
  return prisma.teamMember.deleteMany({ where: { teamId, userId } });
}
