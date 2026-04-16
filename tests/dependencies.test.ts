import request from "supertest";
import app from "../src/app";
import { createTestUser, createTestProject, createTestTask } from "./helpers";

describe("Task Dependencies", () => {
  describe("POST /tasks/:id/dependencies", () => {
    it("should add a dependency (blocker) to a task", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker Task" });
      const taskB = await createTestTask(project.id, { title: "Blocked Task" });

      const res = await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      expect(res.status).toBe(201);
      expect(res.body.data.blockerId).toBe(taskA.id);
      expect(res.body.data.blockedId).toBe(taskB.id);
    });

    it("should return 400 when a task tries to block itself", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .post(`/tasks/${task.id}/dependencies`)
        .send({ blockerId: task.id });

      expect(res.status).toBe(400);
    });

    it("should return 409 if dependency already exists", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker" });
      const taskB = await createTestTask(project.id, { title: "Blocked" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      const res = await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      expect(res.status).toBe(409);
    });

    it("should return 404 if blocker task does not exist", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .post(`/tasks/${task.id}/dependencies`)
        .send({ blockerId: "00000000-0000-0000-0000-000000000000" });

      expect(res.status).toBe(404);
    });

    it("should return 404 if blocked task does not exist", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .post("/tasks/00000000-0000-0000-0000-000000000000/dependencies")
        .send({ blockerId: task.id });

      expect(res.status).toBe(404);
    });
  });

  describe("Circular dependency prevention", () => {
    it("should prevent direct circular dependency (A blocks B, B blocks A)", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Task A" });
      const taskB = await createTestTask(project.id, { title: "Task B" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      const res = await request(app)
        .post(`/tasks/${taskA.id}/dependencies`)
        .send({ blockerId: taskB.id });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain("circular");
    });

    it("should prevent transitive circular dependency (A->B->C->A)", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Task A" });
      const taskB = await createTestTask(project.id, { title: "Task B" });
      const taskC = await createTestTask(project.id, { title: "Task C" });

      // A blocks B
      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      // B blocks C
      await request(app)
        .post(`/tasks/${taskC.id}/dependencies`)
        .send({ blockerId: taskB.id });

      // C blocks A should fail (would create A->B->C->A cycle)
      const res = await request(app)
        .post(`/tasks/${taskA.id}/dependencies`)
        .send({ blockerId: taskC.id });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain("circular");
    });
  });

  describe("DELETE /tasks/:id/dependencies/:blockerId", () => {
    it("should remove a dependency", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker" });
      const taskB = await createTestTask(project.id, { title: "Blocked" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      const res = await request(app).delete(
        `/tasks/${taskB.id}/dependencies/${taskA.id}`,
      );

      expect(res.status).toBe(204);

      const blockers = await request(app).get(`/tasks/${taskB.id}/blockers`);
      expect(blockers.body.data).toHaveLength(0);
    });
  });

  describe("GET /tasks/:id/blockers", () => {
    it("should list all blockers for a task", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker 1" });
      const taskB = await createTestTask(project.id, { title: "Blocker 2" });
      const taskC = await createTestTask(project.id, { title: "Blocked" });

      await request(app)
        .post(`/tasks/${taskC.id}/dependencies`)
        .send({ blockerId: taskA.id });
      await request(app)
        .post(`/tasks/${taskC.id}/dependencies`)
        .send({ blockerId: taskB.id });

      const res = await request(app).get(`/tasks/${taskC.id}/blockers`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("GET /tasks/:id/dependents", () => {
    it("should list all tasks that this task blocks", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker" });
      const taskB = await createTestTask(project.id, { title: "Dependent 1" });
      const taskC = await createTestTask(project.id, { title: "Dependent 2" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });
      await request(app)
        .post(`/tasks/${taskC.id}/dependencies`)
        .send({ blockerId: taskA.id });

      const res = await request(app).get(`/tasks/${taskA.id}/dependents`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("Blocked task status transition prevention", () => {
    it("should prevent moving a blocked task to in_progress", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker" });
      const taskB = await createTestTask(project.id, { title: "Blocked" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      const res = await request(app)
        .patch(`/tasks/${taskB.id}/status`)
        .send({ status: "in_progress" });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain("blocked");
    });

    it("should allow moving to in_progress once all blockers are done", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Blocker" });
      const taskB = await createTestTask(project.id, { title: "Blocked" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      // Complete the blocker: todo -> in_progress -> done
      await request(app)
        .patch(`/tasks/${taskA.id}/status`)
        .send({ status: "in_progress" });
      await request(app)
        .patch(`/tasks/${taskA.id}/status`)
        .send({ status: "done" });

      // Now the blocked task should be able to start
      const res = await request(app)
        .patch(`/tasks/${taskB.id}/status`)
        .send({ status: "in_progress" });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("in_progress");
    });
  });

  describe("Block status in project task list", () => {
    it("should show blockStatus as blocked or ready in project task list", async () => {
      const project = await createTestProject();
      const taskA = await createTestTask(project.id, { title: "Independent" });
      const taskB = await createTestTask(project.id, { title: "Blocked Task" });

      await request(app)
        .post(`/tasks/${taskB.id}/dependencies`)
        .send({ blockerId: taskA.id });

      const res = await request(app).get(`/projects/${project.id}/tasks`);

      expect(res.status).toBe(200);
      const independent = res.body.data.find(
        (t: { title: string }) => t.title === "Independent",
      );
      const blocked = res.body.data.find(
        (t: { title: string }) => t.title === "Blocked Task",
      );

      expect(independent.blockStatus).toBe("ready");
      expect(blocked.blockStatus).toBe("blocked");
    });
  });
});
