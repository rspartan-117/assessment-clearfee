import { Router, Request, Response, NextFunction } from "express";
import * as teamService from "../services/teamService";

const router = Router();

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const team = await teamService.createTeam(req.body);
    res.status(201).json({ data: team });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const teams = await teamService.getTeams();
    res.json({ data: teams });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const team = await teamService.getTeamById(req.params.id);
    res.json({ data: team });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/members", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const member = await teamService.addMember(
      req.params.id,
      req.body.userId,
      req.body.role,
    );
    res.status(201).json({ data: member });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id/members/:userId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await teamService.removeMember(req.params.id, req.params.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
