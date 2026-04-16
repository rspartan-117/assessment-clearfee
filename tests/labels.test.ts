import request from "supertest";
import app from "../src/app";
import { cache } from "../src/utils/cache";
import {
  createTestProject,
  createTestTask,
  createTestLabel,
} from "./helpers";

beforeEach(() => {
  cache.clear();
});

describe("Labels", () => {
  describe("POST /labels", () => {
    it("should create a label", async () => {
      const res = await request(app)
        .post("/labels")
        .send({ name: "bug", color: "#EF4444" });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe("bug");
      expect(res.body.data.color).toBe("#EF4444");
    });

    it("should return 400 if name is missing", async () => {
      const res = await request(app).post("/labels").send({});

      expect(res.status).toBe(400);
    });
  });

  describe("GET /labels", () => {
    it("should list all labels", async () => {
      await createTestLabel({ name: "bug" });
      await createTestLabel({ name: "feature" });

      const res = await request(app).get("/labels");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("POST /labels/tasks/:taskId", () => {
    it("should add a label to a task", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);
      const label = await createTestLabel({ name: "urgent" });

      const res = await request(app)
        .post(`/labels/tasks/${task.id}`)
        .send({ labelId: label.id });

      expect(res.status).toBe(201);
      expect(res.body.data.label.name).toBe("urgent");
    });
  });

  describe("GET /labels/tasks/:taskId", () => {
    it("should list labels for a task", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);
      const label1 = await createTestLabel({ name: "bug" });
      const label2 = await createTestLabel({ name: "urgent" });

      await request(app)
        .post(`/labels/tasks/${task.id}`)
        .send({ labelId: label1.id });
      await request(app)
        .post(`/labels/tasks/${task.id}`)
        .send({ labelId: label2.id });

      const res = await request(app).get(`/labels/tasks/${task.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("DELETE /labels/tasks/:taskId/:labelId", () => {
    it("should remove a label from a task", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);
      const label = await createTestLabel({ name: "bug" });

      await request(app)
        .post(`/labels/tasks/${task.id}`)
        .send({ labelId: label.id });

      const res = await request(app)
        .delete(`/labels/tasks/${task.id}/${label.id}`);

      expect(res.status).toBe(204);
    });
  });

  describe("Label cache consistency", () => {
    it("should not return stale labels after removal", async () => {
      const project = await createTestProject();
      const task = await createTestTask(project.id);
      const label = await createTestLabel({ name: "stale-test" });

      await request(app)
        .post(`/labels/tasks/${task.id}`)
        .send({ labelId: label.id });

      const beforeRemove = await request(app).get(`/labels/tasks/${task.id}`);
      expect(beforeRemove.body.data).toHaveLength(1);

      const deletePromise = request(app)
        .delete(`/labels/tasks/${task.id}/${label.id}`)
        .then((r) => r);

      await new Promise((resolve) => setTimeout(resolve, 50));

      const duringDelete = await request(app).get(`/labels/tasks/${task.id}`);

      await deletePromise;

      const afterDelete = await request(app).get(`/labels/tasks/${task.id}`);

      const staleResults = [duringDelete, afterDelete].filter(
        (r) => r.body.data.length > 0,
      );
      expect(staleResults).toHaveLength(0);
    });
  });
});
