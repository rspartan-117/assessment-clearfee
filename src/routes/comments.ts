import { Router, Request, Response, NextFunction } from "express";
import * as commentService from "../services/commentService";

const router = Router();

router.post(
  "/tasks/:taskId/comments",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await commentService.createComment(
        req.params.taskId,
        req.body,
      );
      res.status(201).json({ data: comment });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/tasks/:taskId/comments",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comments = await commentService.getComments(req.params.taskId);
      res.json({ data: comments });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
