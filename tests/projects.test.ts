import request from "supertest";
import app from "../src/app";
import { createTestProject } from "./helpers";

describe("Projects", () => {
  describe("POST /projects", () => {
    it("should create a project", async () => {
      const res = await request(app)
        .post("/projects")
        .send({ name: "My Project" });

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({ name: "My Project" });
      expect(res.body.data.id).toBeDefined();
    });

    it("should return 400 if name is missing", async () => {
      const res = await request(app).post("/projects").send({});

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("GET /projects", () => {
    it("should list all projects", async () => {
      await createTestProject({ name: "Project A" });
      await createTestProject({ name: "Project B" });

      const res = await request(app).get("/projects");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("GET /projects/:id", () => {
    it("should get a project by id with task count", async () => {
      const project = await createTestProject({ name: "My Project" });

      const res = await request(app).get(`/projects/${project.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("My Project");
      expect(res.body.data._count.tasks).toBe(0);
    });

    it("should return 404 for non-existent project", async () => {
      const res = await request(app).get(
        "/projects/00000000-0000-0000-0000-000000000000",
      );

      expect(res.status).toBe(404);
    });
  });
});
