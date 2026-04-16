import { Request, Response, NextFunction } from "express";
import { NotFoundError, ValidationError, ConflictError } from "../utils/errors";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (
    err instanceof NotFoundError ||
    err instanceof ValidationError ||
    err instanceof ConflictError
  ) {
    return res.status(err.statusCode).json({
      error: { message: err.message, code: err.code },
    });
  }

  console.error(err);
  return res.status(500).json({
    error: { message: "Internal server error", code: "INTERNAL_ERROR" },
  });
}
