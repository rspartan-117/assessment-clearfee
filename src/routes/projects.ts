import { Router, Request, Response, NextFunction } from "express";
import * as projectService from "../services/projectService";

const router = Router();

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.createProject(req.body);
    res.status(201).json({ data: project });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const projects = await projectService.getProjects();
    res.json({ data: projects });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.getProjectById(req.params.id);
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

export default router;
