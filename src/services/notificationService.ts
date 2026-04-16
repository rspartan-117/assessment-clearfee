import * as notificationRepository from "../repositories/notificationRepository";
import * as userRepository from "../repositories/userRepository";
import { NotFoundError } from "../utils/errors";

const userTaskMap = new Map<string, string[]>();

export function trackAssignment(userId: string, taskId: string) {
  const tasks = userTaskMap.get(userId) || [];
  if (!tasks.includes(taskId)) {
    tasks.push(taskId);
    userTaskMap.set(userId, tasks);
  }
}

export function untrackAssignment(userId: string, taskId: string) {
  const tasks = userTaskMap.get(userId) || [];
  userTaskMap.set(userId, tasks.filter((id) => id !== taskId));
}

export function getTrackedTasks(userId: string): string[] {
  return userTaskMap.get(userId) || [];
}

export async function createNotification(data: {
  userId: string;
  type: string;
  message: string;
  entityType?: string;
  entityId?: string;
}) {
  const user = await userRepository.findById(data.userId);
  if (!user) throw new NotFoundError("User not found");

  return notificationRepository.create(data);
}

export async function getNotifications(userId: string) {
  return notificationRepository.findByUser(userId);
}

export async function getUnreadNotifications(userId: string) {
  return notificationRepository.findUnreadByUser(userId);
}

export async function markAsRead(id: string) {
  return notificationRepository.markAsRead(id);
}

export async function markAllAsRead(userId: string) {
  return notificationRepository.markAllAsRead(userId);
}
