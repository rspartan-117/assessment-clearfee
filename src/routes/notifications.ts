import { Router, Request, Response, NextFunction } from "express";
import * as notificationService from "../services/notificationService";

const router = Router();

router.get("/users/:userId/notifications", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notifications = await notificationService.getNotifications(req.params.userId);
    res.json({ data: notifications });
  } catch (err) {
    next(err);
  }
});

router.get("/users/:userId/notifications/unread", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notifications = await notificationService.getUnreadNotifications(req.params.userId);
    res.json({ data: notifications });
  } catch (err) {
    next(err);
  }
});

router.patch("/notifications/:id/read", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id);
    res.json({ data: notification });
  } catch (err) {
    next(err);
  }
});

router.patch("/users/:userId/notifications/read-all", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await notificationService.markAllAsRead(req.params.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
