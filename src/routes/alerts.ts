import { Router, Request, Response, NextFunction } from "express";
import * as alertService from "../services/alertService";

const router = Router();

router.post(
  "/alerts/check",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const results = await alertService.runAllAlertChecks();
      res.json({ data: results });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
