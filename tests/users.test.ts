import request from "supertest";
import app from "../src/app";
import { createTestUser } from "./helpers";

describe("Users", () => {
  describe("POST /users", () => {
    it("should create a user", async () => {
      const res = await request(app)
        .post("/users")
        .send({ name: "Jane Doe", email: "jane@example.com" });

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        name: "Jane Doe",
        email: "jane@example.com",
      });
      expect(res.body.data.id).toBeDefined();
    });

    it("should return 400 if name or email is missing", async () => {
      const res = await request(app).post("/users").send({ name: "No Email" });

      expect(res.status).toBe(400);
    });
  });

  describe("GET /users", () => {
    it("should list all users", async () => {
      await createTestUser({ name: "User A", email: "a@example.com" });
      await createTestUser({ name: "User B", email: "b@example.com" });

      const res = await request(app).get("/users");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("GET /users/:id", () => {
    it("should get a user by id", async () => {
      const user = await createTestUser({
        name: "Found User",
        email: "found@example.com",
      });

      const res = await request(app).get(`/users/${user.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("Found User");
    });

    it("should return 404 for non-existent user", async () => {
      const res = await request(app).get(
        "/users/00000000-0000-0000-0000-000000000000",
      );

      expect(res.status).toBe(404);
    });
  });
});
