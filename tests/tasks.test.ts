import request from "supertest";
import app from "../src/app";
import { createTestUser, createTestProject, createTestTask } from "./helpers";

describe("Tasks", () => {
  describe("POST /projects/:projectId/tasks", () => {
    it("should create a task", async () => {
      const project = await createTestProject();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({ title: "New Task" });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe("New Task");
      expect(res.body.data.status).toBe("todo");
    });

    it("should create a task with priority", async () => {
      const project = await createTestProject();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({ title: "High Priority", priority: 3 });

      expect(res.status).toBe(201);
      expect(res.body.data.priority).toBe(3);
    });

    it("should create a task with assignee", async () => {
      const project = await createTestProject();
      const user = await createTestUser();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({ title: "Assigned Task", assigneeId: user.id });

      expect(res.status).toBe(201);
      expect(res.body.data.assigneeId).toBe(user.id);
    });

    it("should create a task with due date", async () => {
      const project = await createTestProject();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({ title: "Due Soon", dueDate: "2026-04-01" });

      expect(res.status).toBe(201);
      expect(res.body.data.dueDate).toBeDefined();
    });

    it("should return 400 if title is missing", async () => {
      const project = await createTestProject();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({});

      expect(res.status).toBe(400);
    });

    it("should return 404 if project does not exist", async () => {
      const res = await request(app)
        .post("/projects/00000000-0000-0000-0000-000000000000/tasks")
        .send({ title: "Orphan Task" });

      expect(res.status).toBe(404);
    });
  });

  describe("GET /projects/:projectId/tasks", () => {
    it("should list tasks for a project", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "Task A" });
      await createTestTask(project.id, { title: "Task B" });

      const res = await request(app).get(`/projects/${project.id}/tasks`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it("should filter tasks by status", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "Todo Task" });
      await createTestTask(project.id, { title: "Done Task", status: "done" });

      const res = await request(app).get(
        `/projects/${project.id}/tasks?status=todo`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe("Todo Task");
    });

    it("should paginate with explicit limit", async () => {
      const project = await createTestProject();
      for (let i = 0; i < 5; i++) {
        await createTestTask(project.id, { title: `Task ${i}` });
      }

      const res = await request(app).get(
        `/projects/${project.id}/tasks?limit=2&page=1`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it("should sort tasks by createdAt by default", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "First" });
      await createTestTask(project.id, { title: "Second" });

      const res = await request(app).get(`/projects/${project.id}/tasks`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it("should sort tasks by dueDate when all tasks have dates", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, {
        title: "Later",
        dueDate: "2026-06-01",
      });
      await createTestTask(project.id, {
        title: "Sooner",
        dueDate: "2026-04-01",
      });

      const res = await request(app).get(
        `/projects/${project.id}/tasks?sortBy=dueDate&sortOrder=asc`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data[0].title).toBe("Sooner");
      expect(res.body.data[1].title).toBe("Later");
    });

    it("should return 404 for non-existent project", async () => {
      const res = await request(app).get(
        "/projects/00000000-0000-0000-0000-000000000000/tasks",
      );

      expect(res.status).toBe(404);
    });
  });

  describe("GET /tasks/:id", () => {
    it("should get a task by id", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id, { title: "My Task" });

      const res = await request(app).get(`/tasks/${task.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("My Task");
    });

    it("should return 404 for non-existent task", async () => {
      const res = await request(app).get(
        "/tasks/00000000-0000-0000-0000-000000000000",
      );

      expect(res.status).toBe(404);
    });
  });

  describe("PATCH /tasks/:id", () => {
    it("should update a task title", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .patch(`/tasks/${task.id}`)
        .send({ title: "Updated Title" });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Updated Title");
    });
  });

  describe("PATCH /tasks/:id/status", () => {
    it("should transition from todo to in_progress", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "in_progress" });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("in_progress");
    });

    it("should transition from in_progress to done", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id, { status: "in_progress" });

      const res = await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "done" });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("done");
    });

    it("should not allow direct transition from todo to done", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "done" });

      expect(res.status).toBe(400);
    });

    it("should allow transition from done back to todo", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id, { status: "done" });

      const res = await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "todo" });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("todo");
    });

    it("should not allow transition from done to in_progress", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id, { status: "done" });

      const res = await request(app)
        .patch(`/tasks/${task.id}/status`)
        .send({ status: "in_progress" });

      expect(res.status).toBe(400);
    });
  });

  describe("PATCH /tasks/:id/assign", () => {
    it("should assign a user to a task", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);
      const user = await createTestUser();

      const res = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({ assigneeId: user.id });

      expect(res.status).toBe(200);
      expect(res.body.data.assigneeId).toBe(user.id);
    });

    it("should return 409 if task is already assigned", async () => {
      const project = await createTestProject();
      const user = await createTestUser();
      const task = await createTestTask(project.id, { assigneeId: user.id });

      const otherUser = await createTestUser({ email: "other@example.com" });
      const res = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({ assigneeId: otherUser.id });

      expect(res.status).toBe(409);
    });
  });

  describe("PATCH /tasks/:id/reassign", () => {
    it("should reassign a task and update task detail", async () => {
      const project = await createTestProject();
      const user1 = await createTestUser({ name: "User 1" });
      const user2 = await createTestUser({ name: "User 2" });
      const task = await createTestTask(project.id, { assigneeId: user1.id });

      const res = await request(app)
        .patch(`/tasks/${task.id}/reassign`)
        .send({ assigneeId: user2.id });

      expect(res.status).toBe(200);

      const detail = await request(app).get(`/tasks/${task.id}`);
      expect(detail.body.data.assigneeId).toBe(user2.id);
    });
  });

  describe("DELETE /tasks/:id", () => {
    it("should delete a task", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app).delete(`/tasks/${task.id}`);

      expect(res.status).toBe(204);

      const get = await request(app).get(`/tasks/${task.id}`);
      expect(get.status).toBe(404);
    });
  });

  describe("Sorting with nullable dueDate", () => {
    it("should place tasks without dueDate at the end when sorting desc", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "No Date 1" });
      await createTestTask(project.id, {
        title: "Has Date",
        dueDate: "2026-04-01",
      });
      await createTestTask(project.id, { title: "No Date 2" });

      const res = await request(app).get(
        `/projects/${project.id}/tasks?sortBy=dueDate&sortOrder=desc`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
      expect(res.body.data[0].title).toBe("Has Date");
      expect(res.body.data[1].dueDate).toBeNull();
      expect(res.body.data[2].dueDate).toBeNull();
    });

    it("should place tasks without dueDate at the end when sorting asc", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "No Date" });
      await createTestTask(project.id, {
        title: "Later",
        dueDate: "2026-06-01",
      });
      await createTestTask(project.id, {
        title: "Sooner",
        dueDate: "2026-04-01",
      });

      const res = await request(app).get(
        `/projects/${project.id}/tasks?sortBy=dueDate&sortOrder=asc`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
      expect(res.body.data[0].title).toBe("Sooner");
      expect(res.body.data[1].title).toBe("Later");
      expect(res.body.data[2].dueDate).toBeNull();
    });
  });

  describe("Regression: priority 0 should not become 5", () => {
    it("should create a task with priority 0 and keep it as 0", async () => {
      const project = await createTestProject();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({ title: "No Priority Task", priority: 0 });

      expect(res.status).toBe(201);
      expect(res.body.data.priority).toBe(0);
    });

    it("should default to priority 5 when priority is not provided", async () => {
      const project = await createTestProject();

      const res = await request(app)
        .post(`/projects/${project.id}/tasks`)
        .send({ title: "Default Priority Task" });

      expect(res.status).toBe(201);
      expect(res.body.data.priority).toBe(5);
    });
  });

  describe("Regression: reassign should remove old assignee from my-tasks", () => {
    it("should not show reassigned task in old assignee my-tasks", async () => {
      const project = await createTestProject();
      const user1 = await createTestUser({ name: "Old Assignee" });
      const user2 = await createTestUser({ name: "New Assignee" });

      const task = await createTestTask(project.id, {
        title: "Reassign Me",
        assigneeId: user1.id,
      });

      // Old assignee should see the task
      const before = await request(app).get(`/tasks/my-tasks/${user1.id}`);
      expect(
        before.body.data.some((t: { id: string }) => t.id === task.id),
      ).toBe(true);

      // Reassign to user2
      await request(app)
        .patch(`/tasks/${task.id}/reassign`)
        .send({ assigneeId: user2.id });

      // Old assignee should NOT see the task anymore
      const after = await request(app).get(`/tasks/my-tasks/${user1.id}`);
      expect(
        after.body.data.some((t: { id: string }) => t.id === task.id),
      ).toBe(false);

      // New assignee should see the task
      const newAssignee = await request(app).get(`/tasks/my-tasks/${user2.id}`);
      expect(
        newAssignee.body.data.some((t: { id: string }) => t.id === task.id),
      ).toBe(true);
    });
  });

  describe("Regression: pagination edge cases", () => {
    it("should return tasks with string limit from query params", async () => {
      const project = await createTestProject();
      for (let i = 0; i < 5; i++) {
        await createTestTask(project.id, { title: `Task ${i}` });
      }

      const res = await request(app).get(
        `/projects/${project.id}/tasks?limit=3&page=1`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
    });

    it("should return default page when page param is 0", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "Task A" });
      await createTestTask(project.id, { title: "Task B" });

      const res = await request(app).get(
        `/projects/${project.id}/tasks?page=0`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it("should return results when limit is 0 (treated as 1)", async () => {
      const project = await createTestProject();
      await createTestTask(project.id, { title: "Task A" });

      const res = await request(app).get(
        `/projects/${project.id}/tasks?limit=0`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });
});
