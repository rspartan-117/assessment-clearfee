import prisma from "../prisma";
import { applyDefaults } from "../utils/pagination";

export async function create(data: {
  title: string;
  description?: string;
  status?: string;
  priority?: number;
  dueDate?: Date;
  projectId: string;
  assigneeId?: string;
}) {
  return prisma.task.create({ data });
}

export async function findByProject(
  projectId: string,
  filters: {
    status?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: number | string;
    limit?: number | string;
  },
) {
  const where: Record<string, unknown> = { projectId };
  if (filters.status) {
    where.status = filters.status;
  }

  const { skip, take } = applyDefaults({
    page: filters.page,
    limit: filters.limit,
  });

  const sortBy = filters.sortBy || "createdAt";
  const sortOrder = filters.sortOrder || "desc";

  let orderBy: object;
  if (sortBy === "dueDate") {
    orderBy = { [sortBy]: { sort: sortOrder, nulls: "last" } };
  } else {
    orderBy = { [sortBy]: sortOrder };
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy,
    skip,
    take,
    include: {
      assignee: true,
      labels: { include: { label: true } },
      blockedBy: {
        include: {
          blocker: { select: { id: true, status: true, title: true } },
        },
      },
    },
  });

  return tasks.map((task: Record<string, unknown>) => {
    const blockedBy =
      (task.blockedBy as Array<{ blocker: { status: string } }>) || [];
    const unresolvedBlockers = blockedBy.filter(
      (dep) => dep.blocker.status !== "done",
    );
    return {
      ...task,
      blockStatus: unresolvedBlockers.length > 0 ? "blocked" : "ready",
    };
  });
}

export async function findById(id: string) {
  return prisma.task.findUnique({
    where: { id },
    include: {
      comments: { include: { author: true }, orderBy: { createdAt: "asc" } },
      assignee: true,
      labels: { include: { label: true } },
      blockedBy: {
        include: {
          blocker: { select: { id: true, status: true, title: true } },
        },
      },
      blocking: {
        include: {
          blocked: { select: { id: true, status: true, title: true } },
        },
      },
    },
  });
}

export async function findByAssignee(assigneeId: string) {
  return prisma.task.findMany({
    where: { assigneeId },
    include: { project: true, assignee: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function findByIds(ids: string[]) {
  return prisma.task.findMany({
    where: { id: { in: ids } },
    include: { project: true, assignee: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function update(
  id: string,
  data: {
    title?: string;
    description?: string;
    status?: string;
    priority?: number;
    dueDate?: Date;
    assigneeId?: string;
  },
) {
  return prisma.task.update({ where: { id }, data });
}

export async function remove(id: string) {
  return prisma.task.delete({ where: { id } });
}
