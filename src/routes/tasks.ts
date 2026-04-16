import { Router, Request, Response, NextFunction } from "express";
import * as taskService from "../services/taskService";
import * as commentService from "../services/commentService";

const router = Router();

router.post(
  "/projects/:projectId/tasks",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.createTask(req.params.projectId, {
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
        assigneeId: req.body.assigneeId,
      });
      res.status(201).json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/projects/:projectId/tasks",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tasks = await taskService.getTasksByProject(
        req.params.projectId,
        {
          status: req.query.status as string | undefined,
          sortBy: req.query.sortBy as string | undefined,
          sortOrder: req.query.sortOrder as string | undefined,
          page: req.query.page as string | undefined,
          limit: req.query.limit as string | undefined,
        },
      );
      res.json({ data: tasks });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/tasks/my-tasks/:userId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tasks = await taskService.getMyTasks(req.params.userId);
      res.json({ data: tasks });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/tasks/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.getTaskById(req.params.id);
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/tasks/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.updateTask(req.params.id, {
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
      });
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/tasks/:id/status",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.updateTaskStatus(
        req.params.id,
        req.body.status,
      );
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/tasks/:id/assign",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.assignTask(
        req.params.id,
        req.body.assigneeId,
      );
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/tasks/:id/reassign",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.reassignTask(
        req.params.id,
        req.body.assigneeId,
      );
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  "/tasks/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await taskService.deleteTask(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/tasks/:id/latest-comment",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await commentService.getLatestComment(req.params.id);
      res.json({ data: comment });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
