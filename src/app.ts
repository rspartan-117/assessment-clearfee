import express from "express";
import { requestEnricher } from "./middleware/requestEnricher";
import userRoutes from "./routes/users";
import projectRoutes from "./routes/projects";
import taskRoutes from "./routes/tasks";
import commentRoutes from "./routes/comments";
import teamRoutes from "./routes/teams";
import labelRoutes from "./routes/labels";
import notificationRoutes from "./routes/notifications";
import dependencyRoutes from "./routes/dependencies";
import alertRoutes from "./routes/alerts";
import { errorHandler } from "./middleware/errorHandler";
import { setupSwagger } from "./swagger";

const app = express();

app.use(express.json());
app.use(requestEnricher);

app.use("/users", userRoutes);
app.use("/projects", projectRoutes);
app.use(taskRoutes);
app.use(commentRoutes);
app.use("/teams", teamRoutes);
app.use("/labels", labelRoutes);
app.use(notificationRoutes);
app.use(dependencyRoutes);
app.use(alertRoutes);

setupSwagger(app);

app.use(errorHandler);

export default app;
