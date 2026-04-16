import * as userRepository from "../repositories/userRepository";
import { NotFoundError, ValidationError } from "../utils/errors";

export async function createUser(data: { name: string; email: string }) {
  if (!data.name || !data.email) {
    throw new ValidationError("Name and email are required");
  }

  return userRepository.create(data);
}

export async function getUsers() {
  return userRepository.findAll();
}

export async function getUserById(id: string) {
  const user = await userRepository.findById(id);
  if (!user) throw new NotFoundError("User not found");
  return user;
}
