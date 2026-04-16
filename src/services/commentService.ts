import * as commentRepository from "../repositories/commentRepository";
import * as taskRepository from "../repositories/taskRepository";
import * as userRepository from "../repositories/userRepository";
import { NotFoundError, ValidationError } from "../utils/errors";

export async function createComment(
  taskId: string,
  data: { body: string; authorId?: string },
) {
  if (!data.body) {
    throw new ValidationError("Comment body is required");
  }

  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  if (data.authorId) {
    const user = await userRepository.findById(data.authorId);
    if (!user) throw new NotFoundError("Author not found");
  }

  return commentRepository.create({ ...data, taskId });
}

export async function getComments(taskId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  return commentRepository.findByTask(taskId);
}

export async function getLatestComment(taskId: string) {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError("Task not found");

  return commentRepository.findLatestByTask(taskId);
}
