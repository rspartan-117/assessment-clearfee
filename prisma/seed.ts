import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.notification.deleteMany();
  await prisma.taskLabel.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.label.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({
    data: { name: "Alice Chen", email: "alice@example.com" },
  });
  const bob = await prisma.user.create({
    data: { name: "Bob Martinez", email: "bob@example.com" },
  });
  const carol = await prisma.user.create({
    data: { name: "Carol Kim", email: "carol@example.com" },
  });
  const dave = await prisma.user.create({
    data: { name: "Dave Patel", email: "dave@example.com" },
  });
  const eve = await prisma.user.create({
    data: { name: "Eve Johnson", email: "eve@example.com" },
  });

  const engineering = await prisma.team.create({ data: { name: "Engineering" } });
  const design = await prisma.team.create({ data: { name: "Design" } });
  const product = await prisma.team.create({ data: { name: "Product" } });

  await prisma.teamMember.createMany({
    data: [
      { teamId: engineering.id, userId: alice.id, role: "lead" },
      { teamId: engineering.id, userId: bob.id, role: "member" },
      { teamId: engineering.id, userId: carol.id, role: "member" },
      { teamId: design.id, userId: alice.id, role: "member" },
      { teamId: design.id, userId: dave.id, role: "lead" },
      { teamId: product.id, userId: eve.id, role: "lead" },
      { teamId: product.id, userId: carol.id, role: "member" },
    ],
  });

  const apiProject = await prisma.project.create({
    data: { name: "API Platform", teamId: engineering.id },
  });
  const webApp = await prisma.project.create({
    data: { name: "Web Application", teamId: engineering.id },
  });
  const redesign = await prisma.project.create({
    data: { name: "Website Redesign", teamId: design.id },
  });
  const mobileApp = await prisma.project.create({
    data: { name: "Mobile App", teamId: product.id },
  });
  const infraProject = await prisma.project.create({
    data: { name: "Infrastructure", teamId: engineering.id },
  });

  const tasks = await Promise.all([
    prisma.task.create({
      data: {
        title: "Implement REST endpoints",
        description: "Build CRUD endpoints for the user resource",
        status: "done",
        priority: 2,
        dueDate: new Date("2026-04-01"),
        projectId: apiProject.id,
        assigneeId: alice.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Add authentication middleware",
        status: "in_progress",
        priority: 3,
        dueDate: new Date("2026-04-05"),
        projectId: apiProject.id,
        assigneeId: bob.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Write API documentation",
        status: "todo",
        priority: 1,
        dueDate: new Date("2026-04-10"),
        projectId: apiProject.id,
        assigneeId: carol.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Set up rate limiting",
        status: "todo",
        priority: 0,
        projectId: apiProject.id,
        assigneeId: alice.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Database optimization",
        status: "todo",
        priority: 0,
        projectId: apiProject.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Fix login page layout",
        status: "done",
        priority: 2,
        dueDate: new Date("2026-03-20"),
        projectId: webApp.id,
        assigneeId: dave.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Implement dashboard charts",
        status: "in_progress",
        priority: 3,
        dueDate: new Date("2026-04-15"),
        projectId: webApp.id,
        assigneeId: alice.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Add dark mode support",
        status: "todo",
        priority: 1,
        projectId: webApp.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Performance audit",
        status: "todo",
        priority: 0,
        projectId: webApp.id,
        assigneeId: bob.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Redesign homepage",
        status: "in_progress",
        priority: 3,
        dueDate: new Date("2026-04-01"),
        projectId: redesign.id,
        assigneeId: dave.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Create component library",
        status: "todo",
        priority: 2,
        dueDate: new Date("2026-04-20"),
        projectId: redesign.id,
        assigneeId: alice.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Update brand colors",
        status: "done",
        priority: 1,
        dueDate: new Date("2026-03-15"),
        projectId: redesign.id,
        assigneeId: dave.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Accessibility review",
        status: "todo",
        priority: 2,
        projectId: redesign.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Set up CI/CD pipeline",
        status: "done",
        priority: 3,
        dueDate: new Date("2026-03-10"),
        projectId: infraProject.id,
        assigneeId: bob.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Configure monitoring",
        status: "in_progress",
        priority: 2,
        projectId: infraProject.id,
        assigneeId: carol.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Set up staging environment",
        status: "todo",
        priority: 1,
        projectId: infraProject.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Security audit",
        status: "todo",
        priority: 0,
        projectId: infraProject.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "iOS onboarding flow",
        status: "in_progress",
        priority: 3,
        dueDate: new Date("2026-04-08"),
        projectId: mobileApp.id,
        assigneeId: eve.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Push notification integration",
        status: "todo",
        priority: 2,
        dueDate: new Date("2026-04-25"),
        projectId: mobileApp.id,
        assigneeId: carol.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Offline sync support",
        status: "todo",
        priority: 1,
        projectId: mobileApp.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "App store submission",
        status: "todo",
        priority: 0,
        projectId: mobileApp.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Load testing",
        status: "todo",
        priority: 2,
        dueDate: new Date("2026-05-01"),
        projectId: apiProject.id,
        assigneeId: bob.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Error tracking setup",
        status: "todo",
        priority: 1,
        projectId: webApp.id,
        assigneeId: carol.id,
      },
    }),
  ]);

  const bugLabel = await prisma.label.create({ data: { name: "bug", color: "#EF4444" } });
  const featureLabel = await prisma.label.create({ data: { name: "feature", color: "#3B82F6" } });
  const urgentLabel = await prisma.label.create({ data: { name: "urgent", color: "#F59E0B" } });
  const docsLabel = await prisma.label.create({ data: { name: "docs", color: "#10B981" } });
  const techDebtLabel = await prisma.label.create({ data: { name: "tech-debt", color: "#8B5CF6" } });
  const designLabel = await prisma.label.create({ data: { name: "design", color: "#EC4899" } });
  const securityLabel = await prisma.label.create({ data: { name: "security", color: "#F97316" } });
  const performanceLabel = await prisma.label.create({ data: { name: "performance", color: "#06B6D4" } });
  const infraLabel = await prisma.label.create({ data: { name: "infrastructure", color: "#6366F1" } });
  const mobileLabel = await prisma.label.create({ data: { name: "mobile", color: "#14B8A6" } });
  const uxLabel = await prisma.label.create({ data: { name: "ux", color: "#A855F7" } });

  await prisma.taskLabel.createMany({
    data: [
      { taskId: tasks[0].id, labelId: featureLabel.id },
      { taskId: tasks[1].id, labelId: securityLabel.id },
      { taskId: tasks[1].id, labelId: urgentLabel.id },
      { taskId: tasks[2].id, labelId: docsLabel.id },
      { taskId: tasks[3].id, labelId: performanceLabel.id },
      { taskId: tasks[4].id, labelId: techDebtLabel.id },
      { taskId: tasks[5].id, labelId: bugLabel.id },
      { taskId: tasks[6].id, labelId: featureLabel.id },
      { taskId: tasks[6].id, labelId: uxLabel.id },
      { taskId: tasks[7].id, labelId: featureLabel.id },
      { taskId: tasks[8].id, labelId: performanceLabel.id },
      { taskId: tasks[9].id, labelId: designLabel.id },
      { taskId: tasks[9].id, labelId: urgentLabel.id },
      { taskId: tasks[10].id, labelId: designLabel.id },
      { taskId: tasks[11].id, labelId: designLabel.id },
      { taskId: tasks[12].id, labelId: uxLabel.id },
      { taskId: tasks[13].id, labelId: infraLabel.id },
      { taskId: tasks[14].id, labelId: infraLabel.id },
      { taskId: tasks[16].id, labelId: securityLabel.id },
      { taskId: tasks[17].id, labelId: mobileLabel.id },
      { taskId: tasks[18].id, labelId: mobileLabel.id },
      { taskId: tasks[19].id, labelId: mobileLabel.id },
      { taskId: tasks[21].id, labelId: performanceLabel.id },
    ],
  });

  const commentData = [
    { body: "Endpoints are looking good, just need to add validation", taskId: tasks[0].id, authorId: bob.id },
    { body: "Let's use JWT for this", taskId: tasks[1].id, authorId: alice.id },
    { body: "I've started on the Swagger setup", taskId: tasks[2].id, authorId: carol.id },
    { body: "Should we use a token bucket or sliding window?", taskId: tasks[3].id, authorId: alice.id },
    { body: "The N+1 queries are the main bottleneck", taskId: tasks[4].id, authorId: bob.id },
    { body: "Fixed the flexbox issue on mobile", taskId: tasks[5].id, authorId: dave.id },
    { body: "Using Chart.js for the graphs", taskId: tasks[6].id, authorId: alice.id },
    { body: "We should support system preference detection", taskId: tasks[7].id, authorId: dave.id },
    { body: "Lighthouse score is at 72, targeting 90+", taskId: tasks[8].id, authorId: bob.id },
    { body: "New mockups are in Figma", taskId: tasks[9].id, authorId: dave.id },
    { body: "Should we use Storybook?", taskId: tasks[10].id, authorId: alice.id },
    { body: "Colors updated in the design tokens", taskId: tasks[11].id, authorId: dave.id },
    { body: "WCAG 2.1 AA is the target", taskId: tasks[12].id, authorId: eve.id },
    { body: "GitHub Actions pipeline is live", taskId: tasks[13].id, authorId: bob.id },
    { body: "Grafana dashboards are being set up", taskId: tasks[14].id, authorId: carol.id },
    { body: "Need to provision the AWS resources first", taskId: tasks[15].id, authorId: bob.id },
    { body: "The onboarding is almost ready for review", taskId: tasks[17].id, authorId: eve.id },
    { body: "Firebase or our own service?", taskId: tasks[18].id, authorId: carol.id },
  ];

  for (const c of commentData) {
    await prisma.comment.create({ data: c });
  }

  await prisma.notification.createMany({
    data: [
      { userId: alice.id, type: "task_assigned", message: "You were assigned to: Implement REST endpoints", entityType: "task", entityId: tasks[0].id },
      { userId: bob.id, type: "task_assigned", message: "You were assigned to: Add authentication middleware", entityType: "task", entityId: tasks[1].id },
      { userId: carol.id, type: "task_assigned", message: "You were assigned to: Write API documentation", entityType: "task", entityId: tasks[2].id },
      { userId: alice.id, type: "task_completed", message: "Task completed: Implement REST endpoints", entityType: "task", entityId: tasks[0].id, read: true },
      { userId: dave.id, type: "task_assigned", message: "You were assigned to: Fix login page layout", entityType: "task", entityId: tasks[5].id },
      { userId: dave.id, type: "task_completed", message: "Task completed: Fix login page layout", entityType: "task", entityId: tasks[5].id, read: true },
      { userId: alice.id, type: "task_assigned", message: "You were assigned to: Implement dashboard charts", entityType: "task", entityId: tasks[6].id },
      { userId: dave.id, type: "task_assigned", message: "You were assigned to: Redesign homepage", entityType: "task", entityId: tasks[9].id },
      { userId: alice.id, type: "task_assigned", message: "You were assigned to: Create component library", entityType: "task", entityId: tasks[10].id },
      { userId: bob.id, type: "task_assigned", message: "You were assigned to: Set up CI/CD pipeline", entityType: "task", entityId: tasks[13].id },
      { userId: bob.id, type: "task_completed", message: "Task completed: Set up CI/CD pipeline", entityType: "task", entityId: tasks[13].id, read: true },
      { userId: carol.id, type: "task_assigned", message: "You were assigned to: Configure monitoring", entityType: "task", entityId: tasks[14].id },
      { userId: eve.id, type: "task_assigned", message: "You were assigned to: iOS onboarding flow", entityType: "task", entityId: tasks[17].id },
      { userId: carol.id, type: "task_assigned", message: "You were assigned to: Push notification integration", entityType: "task", entityId: tasks[18].id },
      { userId: bob.id, type: "task_assigned", message: "You were assigned to: Load testing", entityType: "task", entityId: tasks[21].id },
      { userId: carol.id, type: "task_assigned", message: "You were assigned to: Error tracking setup", entityType: "task", entityId: tasks[22].id },
    ],
  });

  console.log("Seed complete:");
  console.log(`  Users: 5`);
  console.log(`  Teams: 3`);
  console.log(`  Projects: 5`);
  console.log(`  Tasks: ${tasks.length}`);
  console.log(`  Labels: 11`);
  console.log(`  Comments: ${commentData.length}`);
  console.log(`  Notifications: 16`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
