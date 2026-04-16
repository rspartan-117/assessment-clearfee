import request from "supertest";
import app from "../src/app";

export async function createTestUser(
  overrides: { name?: string; email?: string } = {},
) {
  const res = await request(app)
    .post("/users")
    .send({
      name: overrides.name || "Test User",
      email: overrides.email || `test-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
    });
  return res.body.data;
}

export async function createTestTeam(
  overrides: { name?: string } = {},
) {
  const res = await request(app)
    .post("/teams")
    .send({
      name: overrides.name || "Test Team",
    });
  return res.body.data;
}

export async function createTestProject(
  overrides: { name?: string; teamId?: string } = {},
) {
  const res = await request(app)
    .post("/projects")
    .send({
      name: overrides.name || "Test Project",
      teamId: overrides.teamId,
    });
  return res.body.data;
}

export async function createTestTask(
  projectId: string,
  overrides: {
    title?: string;
    description?: string;
    priority?: number;
    dueDate?: string;
    assigneeId?: string;
    status?: string;
  } = {},
) {
  const res = await request(app)
    .post(`/projects/${projectId}/tasks`)
    .send({
      title: overrides.title || "Test Task",
      description: overrides.description,
      priority: overrides.priority,
      dueDate: overrides.dueDate,
      assigneeId: overrides.assigneeId,
    });

  const task = res.body.data;

  if (overrides.status && overrides.status !== "todo") {
    if (overrides.status === "in_progress") {
      await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "in_progress" });
    } else if (overrides.status === "done") {
      await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "in_progress" });
      await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "done" });
    }
  }

  const updated = await request(app).get(`/tasks/${task.id}`);
  return updated.body.data;
}

export async function createTestLabel(
  overrides: { name?: string; color?: string } = {},
) {
  const res = await request(app)
    .post("/labels")
    .send({
      name: overrides.name || `label-${Date.now()}`,
      color: overrides.color || "#3B82F6",
    });
  return res.body.data;
}

export async function createTestComment(
  taskId: string,
  overrides: { body?: string; authorId?: string } = {},
) {
  const res = await request(app)
    .post(`/tasks/${taskId}/comments`)
    .send({
      body: overrides.body || "Test comment",
      authorId: overrides.authorId,
    });
  return res.body.data;
}
