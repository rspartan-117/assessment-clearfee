import request from "supertest";
import app from "../src/app";
import { createTestUser } from "./helpers";
import * as notificationService from "../src/services/notificationService";

describe("Notifications", () => {
  describe("GET /users/:userId/notifications", () => {
    it("should list notifications for a user", async () => {
      const user = await createTestUser();

      await notificationService.createNotification({
        userId: user.id,
        type: "task_assigned",
        message: "You were assigned a task",
        entityType: "task",
        entityId: "some-task-id",
      });

      const res = await request(app).get(`/users/${user.id}/notifications`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].type).toBe("task_assigned");
    });
  });

  describe("GET /users/:userId/notifications/unread", () => {
    it("should list only unread notifications", async () => {
      const user = await createTestUser();

      await notificationService.createNotification({
        userId: user.id,
        type: "task_assigned",
        message: "Notification 1",
      });
      const notif2 = await notificationService.createNotification({
        userId: user.id,
        type: "task_completed",
        message: "Notification 2",
      });

      await notificationService.markAsRead(notif2.id);

      const res = await request(app).get(`/users/${user.id}/notifications/unread`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].message).toBe("Notification 1");
    });
  });

  describe("PATCH /notifications/:id/read", () => {
    it("should mark a notification as read", async () => {
      const user = await createTestUser();

      const notif = await notificationService.createNotification({
        userId: user.id,
        type: "task_assigned",
        message: "Read me",
      });

      const res = await request(app)
        .patch(`/notifications/${notif.id}/read`);

      expect(res.status).toBe(200);
      expect(res.body.data.read).toBe(true);
    });
  });

  describe("PATCH /users/:userId/notifications/read-all", () => {
    it("should mark all notifications as read", async () => {
      const user = await createTestUser();

      await notificationService.createNotification({
        userId: user.id,
        type: "task_assigned",
        message: "Notif 1",
      });
      await notificationService.createNotification({
        userId: user.id,
        type: "task_assigned",
        message: "Notif 2",
      });

      const res = await request(app)
        .patch(`/users/${user.id}/notifications/read-all`);

      expect(res.status).toBe(204);

      const unread = await request(app)
        .get(`/users/${user.id}/notifications/unread`);
      expect(unread.body.data).toHaveLength(0);
    });
  });
});
