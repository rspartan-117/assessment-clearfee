import app from "./app";
import cron from "node-cron";
import { runAllAlertChecks } from "./services/alertService";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Run smart alerts every hour
cron.schedule("0 * * * *", async () => {
  try {
    const results = await runAllAlertChecks();
    console.log("Smart alerts check completed:", results);
  } catch (err) {
    console.error("Smart alerts check failed:", err);
  }
});
