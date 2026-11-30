import type { BrowserProfile, ScheduledTask } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import {
  buildBoardroomSwarmPrompt,
  buildExecutiveScheduledTaskTitle,
  buildExecutiveThreadPrompt,
  buildExecutiveWorkspaceStrategy,
  buildExecutiveWorkstationBootPrompt,
  buildRevenueScheduledTaskTitle,
  getExecutiveTwinById,
  getRevenuePipelineById,
  KGU_BOARDROOM_MISSIONS,
  KGU_EXECUTIVE_TWINS,
  KGU_REVENUE_PIPELINES,
  KGU_TOTAL_TARGET_ARR_USD,
  KGU_TOTAL_TARGET_MRR_USD,
  matchExecutiveTwinForTask,
  matchExecutiveTwinForThread,
  matchRevenuePipelineForTask,
  mergeExecutiveBrowserProfiles,
  summarizeCSuiteTelemetry,
} from "./csuiteDigitalTwins.logic";

function makeScheduledTask(overrides: Partial<ScheduledTask>): ScheduledTask {
  return {
    id: "task-1" as ScheduledTask["id"],
    title: "[KGU-CEO] Chief Executive Officer · 24/7 Autonomous Twin" as ScheduledTask["title"],
    prompt: "Run CEO pulse" as ScheduledTask["prompt"],
    enabled: true,
    schedule: { type: "interval", everyMs: 1_800_000 },
    projectId: "project-1" as ScheduledTask["projectId"],
    threadId: null,
    workspaceStrategy: {
      type: "worktree",
      baseRef: "HEAD" as Extract<
        ScheduledTask["workspaceStrategy"],
        { readonly type: "worktree" }
      >["baseRef"],
    },
    modelSelection: {
      instanceId: "claude-default" as ScheduledTask["modelSelection"]["instanceId"],
      model: "claude-sonnet-4-5",
    },
    runtimeMode: "full-access",
    interactionMode: "default",
    createdBy: "user",
    creationSource: "web",
    createdAt: "2026-11-03T00:00:00.000Z" as ScheduledTask["createdAt"],
    updatedAt: "2026-11-03T00:00:00.000Z" as ScheduledTask["updatedAt"],
    nextRunAt: "2026-11-03T04:00:00.000Z" as ScheduledTask["nextRunAt"],
    lastRunAt: "2026-11-03T03:30:00.000Z" as ScheduledTask["lastRunAt"],
    lastRunStatus: "succeeded",
    lastRunError: null,
    runCount: 12,
    ...overrides,
  };
}

describe("csuiteDigitalTwins.logic", () => {
  it("matches executive digital twins from scheduled tasks and threads", () => {
    const ceoTwin = getExecutiveTwinById("ceo");
    const ctoTwin = getExecutiveTwinById("cto");

    expect(
      matchExecutiveTwinForTask({
        title: buildExecutiveScheduledTaskTitle(ceoTwin),
        prompt: "any",
      })?.id,
    ).toBe("ceo");

    expect(
      matchExecutiveTwinForTask({
        title: "Custom Engineering Patrol",
        prompt: ctoTwin.autonomousPrompt,
      })?.id,
    ).toBe("cto");

    expect(matchExecutiveTwinForThread({ title: "[KGU-BOARDROOM] Q4 Expansion" })).toBe(
      "boardroom",
    );
    const cfoMatch = matchExecutiveTwinForThread({ title: "[KGU-CFO] Token Economics Audit" });
    expect(cfoMatch !== null && cfoMatch !== "boardroom" ? cfoMatch.id : null).toBe("cfo");
    expect(matchExecutiveTwinForThread({ title: "Unrelated bug fix" })).toBeNull();
  });

  it("summarizes 24/7 C-Suite telemetry and workstation isolation across tasks and threads", () => {
    const tasks: ReadonlyArray<ScheduledTask> = [
      makeScheduledTask({
        id: "task-ceo" as ScheduledTask["id"],
        title: "[KGU-CEO] CEO Twin" as ScheduledTask["title"],
        enabled: true,
        runCount: 10,
        lastRunStatus: "running",
        nextRunAt: "2026-11-03T04:10:00.000Z" as ScheduledTask["nextRunAt"],
      }),
      makeScheduledTask({
        id: "task-cto" as ScheduledTask["id"],
        title: "[KGU-CTO] CTO Twin" as ScheduledTask["title"],
        enabled: true,
        runCount: 25,
        lastRunStatus: "succeeded",
        nextRunAt: "2026-11-03T04:02:00.000Z" as ScheduledTask["nextRunAt"],
      }),
      makeScheduledTask({
        id: "task-cfo" as ScheduledTask["id"],
        title: "[KGU-CFO] CFO Twin" as ScheduledTask["title"],
        enabled: false,
        workspaceStrategy: { type: "root" },
        runCount: 5,
        lastRunStatus: "succeeded",
        nextRunAt: "2026-11-03T03:59:00.000Z" as ScheduledTask["nextRunAt"],
      }),
    ];

    const browserProfiles = mergeExecutiveBrowserProfiles([]);

    const summary = summarizeCSuiteTelemetry({
      twins: KGU_EXECUTIVE_TWINS,
      tasks,
      threads: [
        { title: "[KGU-BOARDROOM] Daily Sync" },
        { title: "[KGU-CTO] Architecture Review" },
        { title: "Regular thread" },
      ],
      browserProfiles,
    });

    expect(summary).toEqual({
      totalTwins: 6,
      deployedCount: 3,
      active24x7Count: 2,
      isolatedWorktreeCount: 2,
      provisionedBrowserCount: 6,
      runningNowCount: 1,
      totalAutonomousRuns: 40,
      executiveThreadCount: 2,
      activeRevenuePipelinesCount: 0,
      totalRevenuePipelines: 4,
      targetMrrUsd: KGU_TOTAL_TARGET_MRR_USD,
      nextPulseAt: "2026-11-03T04:02:00.000Z",
      coveragePercent: 33,
    });
  });

  it("matches and configures KGU revenue pipelines", () => {
    expect(KGU_REVENUE_PIPELINES).toHaveLength(4);
    expect(KGU_TOTAL_TARGET_ARR_USD).toBe(KGU_TOTAL_TARGET_MRR_USD * 12);
    const csuiteBox = getRevenuePipelineById("csuite-in-a-box");
    const title = buildRevenueScheduledTaskTitle(csuiteBox);
    expect(title).toContain("[KGU-REV-CSUITE]");
    expect(matchRevenuePipelineForTask({ title, prompt: "any" })?.id).toBe("csuite-in-a-box");
  });

  it("provisions dedicated workstation strategies, browser profiles, and prompts", () => {
    const cro = getExecutiveTwinById("cro");
    expect(buildExecutiveThreadPrompt(cro, "Launch enterprise tier")).toContain(
      "Launch enterprise tier",
    );
    expect(buildExecutiveThreadPrompt(cro, "   ")).toBe(cro.autonomousPrompt);
    expect(buildExecutiveWorkstationBootPrompt(cro)).toContain(cro.workstation.hostname);

    expect(buildExecutiveWorkspaceStrategy(cro, "worktree", "main")).toEqual({
      type: "worktree",
      baseRef: "main",
    });
    expect(buildExecutiveWorkspaceStrategy(cro, "root")).toEqual({
      type: "root",
    });

    const existing: ReadonlyArray<BrowserProfile> = [
      {
        id: "kgu-ceo-computer" as BrowserProfile["id"],
        name: "KGU CEO Computer" as BrowserProfile["name"],
        kind: "persistent",
      },
    ];
    const merged = mergeExecutiveBrowserProfiles(existing);
    expect(merged).toHaveLength(6);

    const mission = KGU_BOARDROOM_MISSIONS[0]!;
    expect(buildBoardroomSwarmPrompt(mission, "Focus on EMEA expansion")).toContain(
      "Focus on EMEA expansion",
    );
  });
});
