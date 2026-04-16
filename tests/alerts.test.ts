import request from "supertest";
import app from "../src/app";
import prisma from "../src/prisma";
import { createTestUser, createTestProject, createTestTask } from "./helpers";
import * as alertService from "../src/services/alertService";

describe("Smart Alerts", () => {
  describe("Stale task alerts", () => {
    it("should create notification for tasks not updated in 3+ days", async () => {
      const user = await createTestUser();
      const project = await createTestProject();
      const task = await createTestTask(project.id, {
        title: "Stale Task",
        assigneeId: user.id,
      });

      // Manually set updatedAt to 4 days ago
      const fourDaysAgo = new Date();
      fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
      await prisma.task.update({
        where: { id: task.id },
        data: { updatedAt: fourDaysAgo },
      });

      const result = await alertService.checkStaleTaskAlerts();
      expect(result).toBe(1);

      const notifications = await request(app).get(
        `/users/${user.id}/notifications`,
      );
      const staleNotif = notifications.body.data.find(
        (n: { type: string }) => n.type === "stale_task",
      );
      expect(staleNotif).toBeDefined();
      expect(staleNotif.message).toContain("Stale Task");
    });

    it("should not create duplicate stale alerts within cooldown period", async () => {
      const user = await createTestUser();
      const project = await createTestProject();
      const task = await createTestTask(project.id, {
        title: "Stale Again",
        assigneeId: user.id,
      });

      const fourDaysAgo = new Date();
      fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
      await prisma.task.update({
        where: { id: task.id },
        data: { updatedAt: fourDaysAgo },
      });

      await alertService.checkStaleTaskAlerts();
      const secondRun = await alertService.checkStaleTaskAlerts();

      expect(secondRun).toBe(0);
    });

    it("should not flag tasks that were recently updated", async () => {
      const user = await createTestUser();
      const project = await createTestProject();
      await createTestTask(project.id, {
        title: "Fresh Task",
        assigneeId: user.id,
      });

      const result = await alertService.checkStaleTaskAlerts();
      expect(result).toBe(0);
    });

    it("should not flag done tasks", async () => {
      const user = await createTestUser();
      const project = await createTestProject();
      const task = await createTestTask(project.id, {
        title: "Done Task",
        assigneeId: user.id,
        status: "done",
      });

      const fourDaysAgo = new Date();
      fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
      await prisma.task.update({
        where: { id: task.id },
        data: { updatedAt: fourDaysAgo },
      });

      const result = await alertService.checkStaleTaskAlerts();
      expect(result).toBe(0);
    });
  });

  describe("Due date approaching alerts", () => {
    it("should create notification for tasks due within 24 hours", async () => {
      const user = await createTestUser();
      const project = await createTestProject();

      // Create task due in 12 hours
      const dueIn12Hours = new Date();
      dueIn12Hours.setHours(dueIn12Hours.getHours() + 12);

      await prisma.task.create({
        data: {
          title: "Due Soon Task",
          projectId: project.id,
          assigneeId: user.id,
          dueDate: dueIn12Hours,
          status: "in_progress",
        },
      });

      const result = await alertService.checkDueDateAlerts();
      expect(result).toBe(1);

      const notifications = await request(app).get(
        `/users/${user.id}/notifications`,
      );
      const dueNotif = notifications.body.data.find(
        (n: { type: string }) => n.type === "due_date_approaching",
      );
      expect(dueNotif).toBeDefined();
      expect(dueNotif.message).toContain("Due Soon Task");
    });

    it("should not flag tasks due far in the future", async () => {
      const user = await createTestUser();
      const project = await createTestProject();

      const dueNextWeek = new Date();
      dueNextWeek.setDate(dueNextWeek.getDate() + 7);

      await prisma.task.create({
        data: {
          title: "Future Task",
          projectId: project.id,
          assigneeId: user.id,
          dueDate: dueNextWeek,
          status: "todo",
        },
      });

      const result = await alertService.checkDueDateAlerts();
      expect(result).toBe(0);
    });
  });

  describe("Overdue task alerts", () => {
    it("should create notification for overdue tasks", async () => {
      const user = await createTestUser();
      const project = await createTestProject();

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      await prisma.task.create({
        data: {
          title: "Overdue Task",
          projectId: project.id,
          assigneeId: user.id,
          dueDate: yesterday,
          status: "in_progress",
        },
      });

      const result = await alertService.checkOverdueAlerts();
      expect(result).toBe(1);

      const notifications = await request(app).get(
        `/users/${user.id}/notifications`,
      );
      const overdueNotif = notifications.body.data.find(
        (n: { type: string }) => n.type === "task_overdue",
      );
      expect(overdueNotif).toBeDefined();
      expect(overdueNotif.message).toContain("Overdue Task");
    });

    it("should not flag completed overdue tasks", async () => {
      const user = await createTestUser();
      const project = await createTestProject();

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      await prisma.task.create({
        data: {
          title: "Done Overdue",
          projectId: project.id,
          assigneeId: user.id,
          dueDate: yesterday,
          status: "done",
        },
      });

      const result = await alertService.checkOverdueAlerts();
      expect(result).toBe(0);
    });
  });

  describe("POST /alerts/check", () => {
    it("should run all alert checks and return counts", async () => {
      const res = await request(app).post("/alerts/check");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("stale");
      expect(res.body.data).toHaveProperty("dueSoon");
      expect(res.body.data).toHaveProperty("overdue");
    });
  });
});
