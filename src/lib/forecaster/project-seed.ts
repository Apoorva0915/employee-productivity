import type { AdjacencyDifficulty, BaselineRole } from "@prisma/client";
import { createOwnership } from "./access";
import type { PrismaTransaction } from "./types";

export const PHOENIX_PROJECT_ID = "project-phoenix";

const TECHNOLOGY_NAMES = [
  ".NET",
  "Java",
  "Python",
  "Node.js",
  "Angular",
  "React",
  "Manual Testing",
  "Selenium",
  "Power BI",
  "SQL Server",
  "Business Analysis",
  "Agile / Scrum",
] as const;

const SKILL_SUGGESTIONS: Record<(typeof TECHNOLOGY_NAMES)[number], string[]> = {
  ".NET": ["ASP.NET Core", "Entity Framework", "Azure Functions", "C#"],
  Java: ["Spring Boot", "Hibernate", "JUnit", "JVM internals", "Kafka", "Multithreading"],
  Python: ["Pandas", "FastAPI", "PySpark", "Django"],
  "Node.js": ["Express", "NestJS"],
  Angular: ["RxJS", "NgRx", "TypeScript"],
  React: ["Redux", "TypeScript", "Next.js", "Micro-frontends"],
  "Manual Testing": ["Regression", "UAT", "Test design"],
  Selenium: ["TestNG", "Playwright", "Cucumber"],
  "Power BI": ["DAX", "Power Query"],
  "SQL Server": ["T-SQL", "SSIS"],
  "Business Analysis": ["Claims domain", "Care management domain", "Provider domain", "User stories"],
  "Agile / Scrum": ["Jira", "Azure Boards", "Scrum ceremonies"],
};

const ADJACENCY: Array<{
  from: (typeof TECHNOLOGY_NAMES)[number];
  to: (typeof TECHNOLOGY_NAMES)[number];
  effortDays: number;
  difficulty: AdjacencyDifficulty;
}> = [
  { from: ".NET", to: "React", effortDays: 30, difficulty: "Medium" },
  { from: ".NET", to: "Java", effortDays: 20, difficulty: "Low" },
  { from: "Manual Testing", to: "Selenium", effortDays: 20, difficulty: "Medium" },
  { from: "Angular", to: "React", effortDays: 15, difficulty: "Low" },
  { from: "Java", to: "Python", effortDays: 25, difficulty: "Medium" },
  { from: "SQL Server", to: "Power BI", effortDays: 15, difficulty: "Low" },
];

const PHOENIX_BASELINE: Array<{
  technology: "Java" | "React" | ".NET" | "Manual Testing" | "Python";
  skills: string[];
  counts: Partial<Record<BaselineRole, number>>;
}> = [
  { technology: "Java", skills: ["Spring Boot", "Hibernate"], counts: { TL: 1, DEV: 2 } },
  { technology: "React", skills: ["Redux", "TypeScript"], counts: { DEV: 3 } },
  { technology: ".NET", skills: ["ASP.NET Core", "Entity Framework"], counts: { TL: 1, DEV: 4 } },
  { technology: "Manual Testing", skills: ["Regression", "UAT"], counts: { QA: 1 } },
  { technology: "Python", skills: ["Pandas", "FastAPI"], counts: { DEV: 3 } },
];

const ROLES: BaselineRole[] = ["TL", "DEV", "QA", "BA", "SM"];

function technologyId(name: string): string {
  return `tech-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
}

export async function seedProjectCatalog(tx: PrismaTransaction): Promise<void> {
  const techIds = new Map<string, string>();
  for (const name of TECHNOLOGY_NAMES) {
    const id = technologyId(name);
    techIds.set(name, id);
    const existing = await tx.technology.findUnique({ where: { name } });
    if (!existing) {
      await tx.technology.create({ data: { id, name } });
    } else {
      techIds.set(name, existing.id);
    }
    const techKey = techIds.get(name)!;
    for (const skill of SKILL_SUGGESTIONS[name]) {
      const found = await tx.skillSuggestion.findFirst({
        where: { technologyId: techKey, skill },
      });
      if (!found) {
        await tx.skillSuggestion.create({
          data: { technologyId: techKey, skill },
        });
      }
    }
  }

  for (const edge of ADJACENCY) {
    const fromId = techIds.get(edge.from)!;
    const toId = techIds.get(edge.to)!;
    const existing = await tx.skillAdjacency.findFirst({
      where: { fromTechnologyId: fromId, toTechnologyId: toId },
    });
    if (!existing) {
      await tx.skillAdjacency.create({
        data: {
          fromTechnologyId: fromId,
          toTechnologyId: toId,
          effortDays: edge.effortDays,
          difficulty: edge.difficulty,
        },
      });
    }
  }

  let phoenix = await tx.project.findUnique({ where: { id: PHOENIX_PROJECT_ID } });
  if (!phoenix) {
    phoenix = await tx.project.create({
      data: {
        id: PHOENIX_PROJECT_ID,
        name: "Phoenix",
        account: "Enterprise Platform",
        active: true,
      },
    });
  }

  for (const group of PHOENIX_BASELINE) {
    const technologyIdValue = techIds.get(group.technology)!;
    let baselineGroup = await tx.baselineGroup.findFirst({
      where: { projectId: PHOENIX_PROJECT_ID, technologyId: technologyIdValue },
    });
    if (!baselineGroup) {
      baselineGroup = await tx.baselineGroup.create({
        data: {
          projectId: PHOENIX_PROJECT_ID,
          technologyId: technologyIdValue,
          skills: group.skills,
        },
      });
      for (const role of ROLES) {
        await tx.baselineRoleCount.create({
          data: {
            baselineGroupId: baselineGroup.id,
            role,
            headcount: group.counts[role] ?? 0,
          },
        });
      }
    }
  }

  const owner = await tx.user.findUnique({ where: { email: "pallav.jain@forecaster.example" } });
  const actor =
    (await tx.user.findUnique({ where: { email: "admin@forecaster.example" } })) ?? owner;
  if (owner && actor) {
    await createOwnership(tx, PHOENIX_PROJECT_ID, owner.id, actor.id);
  }
}