import swaggerUi from "swagger-ui-express";
import { Express } from "express";

const spec = {
  openapi: "3.0.0",
  info: { title: "Task Manager", version: "1.0.0" },
  tags: [{ name: "Dependencies" }, { name: "Alerts" }],
  paths: {
    "/tasks/{id}/dependencies": {
      post: {
        tags: ["Dependencies"],
        summary: "Add a blocker to a task",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["blockerId"],
                properties: { blockerId: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created" },
          "400": { description: "Self-reference or circular dep" },
          "404": { description: "Task not found" },
          "409": { description: "Already exists" },
        },
      },
    },
    "/tasks/{id}/dependencies/{blockerId}": {
      delete: {
        tags: ["Dependencies"],
        summary: "Remove a blocker",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
          {
            name: "blockerId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "204": { description: "Removed" },
          "404": { description: "Task not found" },
        },
      },
    },
    "/tasks/{id}/blockers": {
      get: {
        tags: ["Dependencies"],
        summary: "List blockers for a task",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "OK" },
          "404": { description: "Task not found" },
        },
      },
    },
    "/tasks/{id}/dependents": {
      get: {
        tags: ["Dependencies"],
        summary: "List tasks this task is blocking",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "OK" },
          "404": { description: "Task not found" },
        },
      },
    },
    "/alerts/check": {
      post: {
        tags: ["Alerts"],
        summary: "Run all alert checks",
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                example: { data: { stale: 2, dueSoon: 1, overdue: 0 } },
              },
            },
          },
        },
      },
    },
  },
};

export function setupSwagger(app: Express) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(spec));
}
