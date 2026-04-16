import { Router, Request, Response, NextFunction } from "express";
import * as labelService from "../services/labelService";

const router = Router();

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const label = await labelService.createLabel(req.body);
    res.status(201).json({ data: label });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const labels = await labelService.getLabels();
    res.json({ data: labels });
  } catch (err) {
    next(err);
  }
});

router.get("/tasks/:taskId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const labels = await labelService.getLabelsForTask(req.params.taskId);
    res.json({ data: labels });
  } catch (err) {
    next(err);
  }
});

router.post("/tasks/:taskId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskLabel = await labelService.addLabelToTask(
      req.params.taskId,
      req.body.labelId,
    );
    res.status(201).json({ data: taskLabel });
  } catch (err) {
    next(err);
  }
});

router.delete("/tasks/:taskId/:labelId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await labelService.removeLabelFromTask(req.params.taskId, req.params.labelId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
