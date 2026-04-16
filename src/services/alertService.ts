import prisma from "../prisma";
import * as notificationRepository from "../repositories/notificationRepository";

const STALE_THRESHOLD_DAYS = 3;
const DUE_SOON_THRESHOLD_HOURS = 24;
const ALERT_COOLDOWN_HOURS = 24;

export async function checkStaleTaskAlerts(): Promise<number> {
  const staleDate = new Date();
  staleDate.setDate(staleDate.getDate() - STALE_THRESHOLD_DAYS);

  const staleTasks = await prisma.task.findMany({
    where: {
      assigneeId: { not: null },
      status: { in: ["todo", "in_progress"] },
      updatedAt: { lt: staleDate },
    },
    include: { assignee: true },
  });

  let created = 0;
  for (const task of staleTasks) {
    if (!task.assigneeId) continue;

    const alreadyNotified = await hasRecentAlert(
      task.assigneeId,
      "stale_task",
      task.id,
    );
    if (alreadyNotified) continue;

    await notificationRepository.create({
      userId: task.assigneeId,
      type: "stale_task",
      message: `Task "${task.title}" has not been updated in ${STALE_THRESHOLD_DAYS}+ days`,
      entityType: "task",
      entityId: task.id,
    });
    created++;
  }

  return created;
}

export async function checkDueDateAlerts(): Promise<number> {
  const now = new Date();
  const threshold = new Date();
  threshold.setHours(threshold.getHours() + DUE_SOON_THRESHOLD_HOURS);

  const dueSoonTasks = await prisma.task.findMany({
    where: {
      assigneeId: { not: null },
      status: { not: "done" },
      dueDate: {
        not: null,
        gt: now,
        lte: threshold,
      },
    },
    include: { assignee: true },
  });

  let created = 0;
  for (const task of dueSoonTasks) {
    if (!task.assigneeId) continue;

    const alreadyNotified = await hasRecentAlert(
      task.assigneeId,
      "due_date_approaching",
      task.id,
    );
    if (alreadyNotified) continue;

    await notificationRepository.create({
      userId: task.assigneeId,
      type: "due_date_approaching",
      message: `Task "${task.title}" is due soon (${task.dueDate!.toISOString().split("T")[0]})`,
      entityType: "task",
      entityId: task.id,
    });
    created++;
  }

  return created;
}

export async function checkOverdueAlerts(): Promise<number> {
  const now = new Date();

  const overdueTasks = await prisma.task.findMany({
    where: {
      assigneeId: { not: null },
      status: { not: "done" },
      dueDate: {
        not: null,
        lt: now,
      },
    },
    include: { assignee: true },
  });

  let created = 0;
  for (const task of overdueTasks) {
    if (!task.assigneeId) continue;

    const alreadyNotified = await hasRecentAlert(
      task.assigneeId,
      "task_overdue",
      task.id,
    );
    if (alreadyNotified) continue;

    await notificationRepository.create({
      userId: task.assigneeId,
      type: "task_overdue",
      message: `Task "${task.title}" is overdue (was due ${task.dueDate!.toISOString().split("T")[0]})`,
      entityType: "task",
      entityId: task.id,
    });
    created++;
  }

  return created;
}

export async function runAllAlertChecks(): Promise<{
  stale: number;
  dueSoon: number;
  overdue: number;
}> {
  const [stale, dueSoon, overdue] = await Promise.all([
    checkStaleTaskAlerts(),
    checkDueDateAlerts(),
    checkOverdueAlerts(),
  ]);

  return { stale, dueSoon, overdue };
}

async function hasRecentAlert(
  userId: string,
  type: string,
  entityId: string,
): Promise<boolean> {
  const cooldownDate = new Date();
  cooldownDate.setHours(cooldownDate.getHours() - ALERT_COOLDOWN_HOURS);

  const existing = await prisma.notification.findFirst({
    where: {
      userId,
      type,
      entityId,
      createdAt: { gt: cooldownDate },
    },
  });

  return !!existing;
}
