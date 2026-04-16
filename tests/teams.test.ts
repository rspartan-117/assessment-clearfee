import request from "supertest";
import app from "../src/app";
import { createTestUser, createTestTeam } from "./helpers";

describe("Teams", () => {
  describe("POST /teams", () => {
    it("should create a team", async () => {
      const res = await request(app)
        .post("/teams")
        .send({ name: "Engineering" });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe("Engineering");
    });

    it("should return 400 if name is missing", async () => {
      const res = await request(app).post("/teams").send({});

      expect(res.status).toBe(400);
    });
  });

  describe("GET /teams", () => {
    it("should list all teams", async () => {
      await createTestTeam({ name: "Team A" });
      await createTestTeam({ name: "Team B" });

      const res = await request(app).get("/teams");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe("GET /teams/:id", () => {
    it("should get a team by id", async () => {
      const team = await createTestTeam({ name: "Design" });

      const res = await request(app).get(`/teams/${team.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("Design");
    });

    it("should return 404 for non-existent team", async () => {
      const res = await request(app).get(
        "/teams/00000000-0000-0000-0000-000000000000",
      );

      expect(res.status).toBe(404);
    });
  });

  describe("POST /teams/:id/members", () => {
    it("should add a member to a team", async () => {
      const team = await createTestTeam();
      const user = await createTestUser();

      const res = await request(app)
        .post(`/teams/${team.id}/members`)
        .send({ userId: user.id });

      expect(res.status).toBe(201);
      expect(res.body.data.user.id).toBe(user.id);
    });

    it("should return 404 for non-existent team", async () => {
      const user = await createTestUser();

      const res = await request(app)
        .post("/teams/00000000-0000-0000-0000-000000000000/members")
        .send({ userId: user.id });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /teams/:id/members/:userId", () => {
    it("should remove a member from a team", async () => {
      const team = await createTestTeam();
      const user = await createTestUser();

      await request(app)
        .post(`/teams/${team.id}/members`)
        .send({ userId: user.id });

      const res = await request(app)
        .delete(`/teams/${team.id}/members/${user.id}`);

      expect(res.status).toBe(204);
    });
  });
});
