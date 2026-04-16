import request from "supertest";
import app from "../src/app";
import {
  createTestUser,
  createTestProject,
  createTestTask,
  createTestComment,
} from "./helpers";

describe("Comments", () => {
  describe("POST /tasks/:taskId/comments", () => {
    it("should create a comment on a task", async () => {
      const project = await createTestProject();
      const user = await createTestUser();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .post(`/tasks/${task.id}/comments`)
        .send({ body: "Great work!", authorId: user.id });

      expect(res.status).toBe(201);
      expect(res.body.data.body).toBe("Great work!");
      expect(res.body.data.author.id).toBe(user.id);
    });

    it("should return 400 if body is missing", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);

      const res = await request(app)
        .post(`/tasks/${task.id}/comments`)
        .send({});

      expect(res.status).toBe(400);
    });

    it("should return 404 if task does not exist", async () => {
      const res = await request(app)
        .post("/tasks/00000000-0000-0000-0000-000000000000/comments")
        .send({ body: "Orphan comment" });

      expect(res.status).toBe(404);
    });
  });

  describe("GET /tasks/:taskId/comments", () => {
    it("should list comments for a task ordered by createdAt asc", async () => {
      const project = await createTestProject();
      const user = await createTestUser();
      const task = await createTestTask(project.id);

      await createTestComment(task.id, { body: "First comment", authorId: user.id });
      await createTestComment(task.id, { body: "Second comment", authorId: user.id });
      await createTestComment(task.id, { body: "Third comment", authorId: user.id });

      const res = await request(app).get(`/tasks/${task.id}/comments`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
      expect(res.body.data[0].body).toBe("First comment");
      expect(res.body.data[1].body).toBe("Second comment");
      expect(res.body.data[2].body).toBe("Third comment");
    });
  });

  describe("GET /tasks/:id/latest-comment", () => {
    it("should return the most recent comment", async () => {
      const project = await createTestProject();
      const user = await createTestUser();
      const task = await createTestTask(project.id);

      await createTestComment(task.id, { body: "First comment", authorId: user.id });
      await createTestComment(task.id, { body: "Second comment", authorId: user.id });
      await createTestComment(task.id, { body: "Third comment", authorId: user.id });

      const res = await request(app).get(`/tasks/${task.id}/latest-comment`);

      expect(res.status).toBe(200);
      expect(res.body.data.body).toBe("Third comment");
    });
  });
});
