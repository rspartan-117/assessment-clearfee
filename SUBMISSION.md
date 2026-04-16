# Submission

## Bug Fixes

### Bug 1: Tasks list comes back empty or shorter than expected

Query params from Express come in as strings. "limit" was passed straight into "Math.min()" without converting to a number, so string comparison broke things. "limit=0" gave (empty results) and "page=0" caused a negative "skip". Fixed by wrapping with "Number()", adding "Math.max(1, ...)" floors, and a "Number.isFinite()" guard for NaN.

### Bug 2: Removed label still shows up when fetching task labels

cache invalidation race. "removeLabelFromTask" was clearing the cache entry _before_ the DB transaction committed (there was even a "sleep(200)" in the middle). Any GET during that window would re-query the DB, find the record still there, and re-populate the cache with stale data. Moved "cache.delete()" to after the transaction and removed the sleep.

### Bug 3: Old assignee still sees task after reassignment in "My Tasks"

"reassignTask" called "trackAssignment" for the new assignee but forgot to call "untrackAssignment" on the old one. The in-memory "userTaskMap" never got cleaned up. One-line fix — call "untrackAssignment(task.assigneeId, taskId)" before doing the reassignment.

### Bug 4: Priority 0 gets saved as priority 5

"req.body.priority || 5" — "||" treats "0" as falsy so priority 0 always became 5. Changed to "??" (nullish coalescing) which only falls back on "null"/"undefined".

### Bug 5: Tasks without due date appear first in sorted view

Postgres puts NULLs first by default in DESC sorts. The Prisma query had no null handling. Added "nulls: "last"" to the "dueDate" orderBy so undated tasks always go to the bottom.

## Features

### Feature 1: Task Workflows (Dependencies)

Added a "TaskDependency" table with "blockerId"/"blockedId" and a unique constraint on the pair. Before creating any dependency, I run a BFS from the blocked task to see if it can already reach the blocker — if yes, it would create a cycle so we reject it. The "blockStatus" field on task list responses is computed on the fly (not stored) based on whether all blockers are "done". Status transitions to "in_progress" are blocked if any blocker isn't done yet.

Main trade-off: BFS hits the DB once per visited node. Fine for normal task graphs, could get slow with large deeply-chained deps. Cross-project dependencies are allowed intentionally since workflows often span project boundaries.

### Feature 2: Smart Alerts

Three alert types: stale (no updates in 3+ days), due soon (within 24h), overdue (past due date). All reuse the existing "Notification" model — no new table needed. A 24-hour cooldown per (user, type, task) prevents duplicate spam. Alerts run on an hourly cron ("node-cron") and can also be triggered manually via "POST /alerts/check". Only assigned, non-done tasks are checked.

The thresholds (3 days, 24h) are hardcoded constants in the service — obvious candidates to make configurable later, but fine for now.
