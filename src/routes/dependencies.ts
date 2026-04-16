import { Router, Request, Response, NextFunction } from "express";
import * as taskDependencyService from "../services/taskDependencyService";

const router = Router();

router.post(
  "/tasks/:id/dependencies",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dependency = await taskDependencyService.addDependency(
        req.body.blockerId,
        req.params.id,
      );
      res.status(201).json({ data: dependency });
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  "/tasks/:id/dependencies/:blockerId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await taskDependencyService.removeDependency(
        req.params.blockerId,
        req.params.id,
      );
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/tasks/:id/blockers",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const blockers = await taskDependencyService.getBlockers(req.params.id);
      res.json({ data: blockers });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/tasks/:id/dependents",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dependents = await taskDependencyService.getDependents(
        req.params.id,
      );
      res.json({ data: dependents });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
