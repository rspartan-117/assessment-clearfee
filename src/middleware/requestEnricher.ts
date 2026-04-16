import { Request, Response, NextFunction } from "express";

export function requestEnricher(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  if (req.body && typeof req.body === "object") {
    if (req.body.priority !== undefined) {
      req.body.priority = Number(req.body.priority);
    }

    if (
      /\/projects\/[^/]+\/tasks\/?$/.test(req.path) &&
      req.method === "POST"
    ) {
      req.body.priority = req.body.priority ?? 5;
    }
  }

  next();
}
