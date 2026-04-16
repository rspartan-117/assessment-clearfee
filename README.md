# Task Management API — Backend Engineering Assessment

**Duration:** 24 hours from when you receive this
**Stack:** TypeScript, Express, Prisma, PostgreSQL
**Deliverable:** Push your code to the `main` branch of this repository

## Setup

```bash
docker compose up -d
npm install
npx prisma db push
npm run seed
npm run dev
npm test
```

## What You Need To Do

### 1. Fix Bugs

Our team has been reporting issues in Slack. Here's what they've said:

---

**#bugs — Frontend team**

> Hey, we're seeing something weird — sometimes when we fetch tasks for a project, the list comes back empty or shorter than expected. It works fine most of the time. We've checked the DB and the tasks are definitely there.

---

**#bugs — QA team**

> Found an issue with labels. If you add a label to a task, then remove it, the label still shows up when you fetch the task's labels. Restarting the server fixes it.

---

**#bugs — Product team**

> We had a user report that after reassigning a task from one person to another, the old assignee can still see the task in their "My Tasks" list. But when they click into the task detail, it shows the correct new assignee.

---

**#bugs — Backend team**

> Something weird with task priority. When we create a task with priority 0 (we use 0 for "no priority"), it gets saved as priority 5 instead.

---

**#bugs — Frontend team**

> When we sort tasks by due date, tasks without a due date show up before tasks that actually have dates. Makes the sorted view useless.

---

### 2. Build Features

**Feature: Task Workflows**

From the PM:

> We need tasks to be able to block other tasks. Right now someone can start working on Task B even though Task A isn't done yet, and Task B depends on Task A's output. We need the system to prevent this somehow. Also, the PM wants to see which tasks are "ready to work on" vs "blocked" when looking at a project's task list. Oh, and make sure people can't create circular dependencies — that came up when we discussed this with the team lead.

**Feature: Smart Alerts**

From the PM:

> Users are complaining they forget about tasks. We want some kind of alerting system. At minimum, if someone hasn't updated a task they're assigned to in a while, we should flag it. The team lead also mentioned that tasks approaching their due date without progress should get flagged too. We discussed having this generate notifications in the system, not emails. The frequency and exact rules are up to you — just make sure it's not spammy.

### 3. Write Tests

Write regression tests for each bug you fix.

### 4. Document Your Work

Fill out `SUBMISSION.md` with your process.
