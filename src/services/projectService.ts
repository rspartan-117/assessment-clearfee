import * as projectRepository from "../repositories/projectRepository";
import { NotFoundError, ValidationError } from "../utils/errors";

export async function createProject(data: { name: string }) {
  if (!data.name) {
    throw new ValidationError("Project name is required");
  }

  return projectRepository.create(data);
}

export async function getProjects() {
  return projectRepository.findAll();
}

export async function getProjectById(id: string) {
  const project = await projectRepository.findById(id);
  if (!project) throw new NotFoundError("Project not found");
  return project;
}
