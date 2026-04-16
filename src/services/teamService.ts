import * as teamRepository from "../repositories/teamRepository";
import * as userRepository from "../repositories/userRepository";
import { NotFoundError, ValidationError } from "../utils/errors";

export async function createTeam(data: { name: string }) {
  if (!data.name) {
    throw new ValidationError("Team name is required");
  }
  return teamRepository.create(data);
}

export async function getTeams() {
  return teamRepository.findAll();
}

export async function getTeamById(id: string) {
  const team = await teamRepository.findById(id);
  if (!team) throw new NotFoundError("Team not found");
  return team;
}

export async function addMember(teamId: string, userId: string, role?: string) {
  const team = await teamRepository.findById(teamId);
  if (!team) throw new NotFoundError("Team not found");

  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError("User not found");

  return teamRepository.addMember(teamId, userId, role);
}

export async function removeMember(teamId: string, userId: string) {
  const team = await teamRepository.findById(teamId);
  if (!team) throw new NotFoundError("Team not found");

  return teamRepository.removeMember(teamId, userId);
}
