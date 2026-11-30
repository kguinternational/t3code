/* oxlint-disable t3code/no-untranslated-copy -- KGU International C-Suite executive dashboard, workstation labels, and revenue pipelines stay English */
import { useAtomValue } from "@effect/atom-react";
import { scopeProjectRef, scopeThreadRef } from "@t3tools/client-runtime/environment";
import {
  isAtomCommandInterrupted,
  settlePromise,
  squashAtomCommandFailure,
} from "@t3tools/client-runtime/state/runtime";
import {
  AuthOrchestrationOperateScope,
  clampManagedRuntimeMode,
  ProviderInstanceId,
  resolveBrowserProfiles,
  type EnvironmentId,
  type ModelSelection,
  type ProjectId,
  type ScheduledTask,
  type ScheduledTaskUpsertInput,
} from "@t3tools/contracts";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ActivityIcon,
  BotIcon,
  BriefcaseBusinessIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  Code2Icon,
  CrownIcon,
  DollarSignIcon,
  ExternalLinkIcon,
  HardDriveIcon,
  LaptopIcon,
  LayersIcon,
  MessageSquarePlusIcon,
  PauseCircleIcon,
  PlayIcon,
  RocketIcon,
  SendIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  ZapIcon,
} from "lucide-react";
import { type ReactNode, useRef, useState } from "react";

import { useNewThreadHandler } from "../../hooks/useHandleNewThread";
import {
  persistClientSettingsUpdate,
  useClientSettings,
  useEnvironmentSettings,
} from "../../hooks/useSettings";
import { newMessageId, newThreadId } from "../../lib/utils";
import { workspaceAreaProps } from "../../lib/workspaceFocus";
import { providerInstanceEntriesFor } from "../../providerInstances";
import { useProjects, useVisibleThreadShells, waitForThreadShell } from "../../state/entities";
import { useEnvironment, useEnvironments } from "../../state/environments";
import { useEnvironmentQuery } from "../../state/query";
import { EMPTY_SERVER_PROVIDERS, serverEnvironment } from "../../state/server";
import { readEnvironmentScope } from "../../state/session";
import { threadEnvironment } from "../../state/threads";
import { useAtomCommand } from "../../state/use-atom-command";
import { useOrchestrationCommand } from "../../state/use-orchestration-command";
import { buildThreadRouteParams } from "../../threadRoutes";
import { AppRouteModal, AppRouteModalClose } from "../AppRouteModal";
import { ScheduledRelativeLabel } from "../settings/ScheduledTasksSettings";
import { scheduledTaskDefaultModel } from "../settings/scheduledTasksSettings.logic";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { ScrollArea } from "../ui/scroll-area";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "../ui/select";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { stackedThreadToast, toastManager } from "../ui/toast";
import {
  WorkspaceBreadcrumb,
  WorkspaceBreadcrumbItem,
  WorkspaceBreadcrumbSeparator,
} from "../WorkspaceBreadcrumb";
import { WorkspacePageContainer } from "../WorkspacePageContainer";
import {
  type BoardroomMissionPreset,
  buildBoardroomSwarmPrompt,
  buildExecutiveScheduledTaskTitle,
  buildExecutiveThreadPrompt,
  buildExecutiveWorkspaceStrategy,
  buildExecutiveWorkstationBootPrompt,
  buildRevenueScheduledTaskTitle,
  type ExecutiveTwinDefinition,
  type ExecutiveTwinId,
  type ExecutiveWorkspaceIsolationMode,
  getExecutiveTwinById,
  KGU_BOARDROOM_MISSIONS,
  KGU_BOARDROOM_TAG,
  KGU_EXECUTIVE_TWINS,
  KGU_REVENUE_PIPELINES,
  KGU_TOTAL_TARGET_ARR_USD,
  KGU_TOTAL_TARGET_MRR_USD,
  matchExecutiveTwinForTask,
  matchExecutiveTwinForThread,
  matchRevenuePipelineForTask,
  mergeExecutiveBrowserProfiles,
  newExecutiveTimestamp,
  PAPER_MCP_ENDPOINT,
  type RevenuePipelineDefinition,
  type RevenuePipelineId,
  summarizeCSuiteTelemetry,
} from "./csuiteDigitalTwins.logic";

const INTERVAL_OPTIONS = [15, 20, 30, 45, 60, 120] as const;

function twinIcon(id: ExecutiveTwinId): ReactNode {
  switch (id) {
    case "ceo":
      return <CrownIcon className="size-4 text-warning" />;
    case "cto":
      return <Code2Icon className="size-4 text-info" />;
    case "cfo":
      return <DollarSignIcon className="size-4 text-success" />;
    case "coo":
      return <ActivityIcon className="size-4 text-update" />;
    case "cro":
      return <TrendingUpIcon className="size-4 text-guest" />;
    case "ciso":
      return <ShieldCheckIcon className="size-4 text-primary" />;
  }
}

function statusBadgeVariant(status: ScheduledTask["lastRunStatus"]) {
  if (status === "failed") return "error" as const;
  if (status === "succeeded") return "success" as const;
  if (status === "running") return "info" as const;
  return "outline" as const;
}

function resolveTaskIsolationMode(
  task: ScheduledTask | undefined,
  twin: ExecutiveTwinDefinition,
): ExecutiveWorkspaceIsolationMode {
  if (!task) return twin.workstation.defaultWorkspaceMode;
  return task.workspaceStrategy.type === "root" ? "root" : "worktree";
}

export function CSuitePage() {
  const contentArea = workspaceAreaProps("c-suite", 1, "KGU International C-Suite Digital Twins");
  const navigate = useNavigate();
  const handleNewThread = useNewThreadHandler();
  const clientSettings = useClientSettings();
  const resolvedBrowserProfiles = resolveBrowserProfiles(clientSettings.browserProfiles);
  const { environments } = useEnvironments();
  const connectedEnvironments = environments.filter(
    (entry) => entry.connection.phase === "connected",
  );
  const permittedEnvironment = connectedEnvironments.find((entry) =>
    readEnvironmentScope(entry.environmentId, AuthOrchestrationOperateScope),
  );
  const defaultEnvironmentId =
    permittedEnvironment?.environmentId ??
    connectedEnvironments[0]?.environmentId ??
    environments[0]?.environmentId ??
    null;

  const [selectedEnvironmentId, setSelectedEnvironmentId] = useState<EnvironmentId | null>(null);
  const environmentId =
    selectedEnvironmentId &&
    environments.some((entry) => entry.environmentId === selectedEnvironmentId)
      ? selectedEnvironmentId
      : defaultEnvironmentId;

  const activeEnvironment = useEnvironment(environmentId);
  const projects = useProjects();
  const environmentProjects = projects.filter(
    (project) => !environmentId || project.environmentId === environmentId,
  );
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectId | null>(null);
  const activeProject =
    environmentProjects.find((project) => project.id === selectedProjectId) ??
    environmentProjects[0] ??
    projects[0] ??
    null;

  const [intervalByTwin, setIntervalByTwin] = useState<Partial<Record<ExecutiveTwinId, number>>>(
    {},
  );
  const [isolationByTwin, setIsolationByTwin] = useState<
    Partial<Record<ExecutiveTwinId, ExecutiveWorkspaceIsolationMode>>
  >({});
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    KGU_BOARDROOM_MISSIONS[0]?.id ?? "autonomous-24x7-standup",
  );
  const [targetTwinOrBoardroom, setTargetTwinOrBoardroom] = useState<"boardroom" | ExecutiveTwinId>(
    "boardroom",
  );
  const [boardroomDirective, setBoardroomDirective] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const busyRef = useRef(false);

  const visibleThreads = useVisibleThreadShells();
  const projectThreads = visibleThreads.filter(
    (thread) =>
      (!activeProject || thread.projectId === activeProject.id) &&
      (!environmentId || thread.environmentId === environmentId),
  );

  if (!environmentId) {
    return (
      <AppRouteModal label="KGU International C-Suite Digital Twins">
        <div {...contentArea} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex min-h-11 shrink-0 items-center justify-between gap-2 border-b ps-5 pe-2">
            <WorkspaceBreadcrumb ariaLabel="KGU C-Suite breadcrumb">
              <WorkspaceBreadcrumbItem current>
                <span>KGU International · C-Suite Digital Twins</span>
              </WorkspaceBreadcrumbItem>
            </WorkspaceBreadcrumb>
            <AppRouteModalClose />
          </header>
          <WorkspacePageContainer width="wide">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CrownIcon />
                </EmptyMedia>
                <EmptyTitle>No execution environment connected</EmptyTitle>
                <EmptyDescription>
                  Connect a local or remote T3 Code environment to activate KGU International&apos;s
                  24/7 C-Suite Digital Twins.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </WorkspacePageContainer>
        </div>
      </AppRouteModal>
    );
  }

  return (
    <CSuiteEnvironmentWorkspace
      contentArea={contentArea}
      environmentId={environmentId}
      activeEnvironmentLabel={activeEnvironment?.label ?? "Local Environment"}
      environments={environments}
      onSelectEnvironment={setSelectedEnvironmentId}
      environmentProjects={environmentProjects}
      activeProject={activeProject}
      onSelectProject={setSelectedProjectId}
      resolvedBrowserProfiles={resolvedBrowserProfiles}
      intervalByTwin={intervalByTwin}
      setIntervalByTwin={setIntervalByTwin}
      isolationByTwin={isolationByTwin}
      setIsolationByTwin={setIsolationByTwin}
      selectedMissionId={selectedMissionId}
      setSelectedMissionId={setSelectedMissionId}
      targetTwinOrBoardroom={targetTwinOrBoardroom}
      setTargetTwinOrBoardroom={setTargetTwinOrBoardroom}
      boardroomDirective={boardroomDirective}
      setBoardroomDirective={setBoardroomDirective}
      busyAction={busyAction}
      setBusyAction={setBusyAction}
      busyRef={busyRef}
      projectThreads={projectThreads}
      navigate={navigate}
      handleNewThread={handleNewThread}
    />
  );
}

interface CSuiteEnvironmentWorkspaceProps {
  readonly contentArea: ReturnType<typeof workspaceAreaProps>;
  readonly environmentId: EnvironmentId;
  readonly activeEnvironmentLabel: string;
  readonly environments: ReturnType<typeof useEnvironments>["environments"];
  readonly onSelectEnvironment: (id: EnvironmentId) => void;
  readonly environmentProjects: ReturnType<typeof useProjects>;
  readonly activeProject: ReturnType<typeof useProjects>[number] | null;
  readonly onSelectProject: (id: ProjectId) => void;
  readonly resolvedBrowserProfiles: ReturnType<typeof resolveBrowserProfiles>;
  readonly intervalByTwin: Partial<Record<ExecutiveTwinId, number>>;
  readonly setIntervalByTwin: React.Dispatch<
    React.SetStateAction<Partial<Record<ExecutiveTwinId, number>>>
  >;
  readonly isolationByTwin: Partial<Record<ExecutiveTwinId, ExecutiveWorkspaceIsolationMode>>;
  readonly setIsolationByTwin: React.Dispatch<
    React.SetStateAction<Partial<Record<ExecutiveTwinId, ExecutiveWorkspaceIsolationMode>>>
  >;
  readonly selectedMissionId: string;
  readonly setSelectedMissionId: (id: string) => void;
  readonly targetTwinOrBoardroom: "boardroom" | ExecutiveTwinId;
  readonly setTargetTwinOrBoardroom: (target: "boardroom" | ExecutiveTwinId) => void;
  readonly boardroomDirective: string;
  readonly setBoardroomDirective: (value: string) => void;
  readonly busyAction: string | null;
  readonly setBusyAction: (value: string | null) => void;
  readonly busyRef: React.MutableRefObject<boolean>;
  readonly projectThreads: ReturnType<typeof useVisibleThreadShells>;
  readonly navigate: ReturnType<typeof useNavigate>;
  readonly handleNewThread: ReturnType<typeof useNewThreadHandler>;
}

function CSuiteEnvironmentWorkspace({
  contentArea,
  environmentId,
  activeEnvironmentLabel,
  environments,
  onSelectEnvironment,
  environmentProjects,
  activeProject,
  onSelectProject,
  resolvedBrowserProfiles,
  intervalByTwin,
  setIntervalByTwin,
  isolationByTwin,
  setIsolationByTwin,
  selectedMissionId,
  setSelectedMissionId,
  targetTwinOrBoardroom,
  setTargetTwinOrBoardroom,
  boardroomDirective,
  setBoardroomDirective,
  busyAction,
  setBusyAction,
  busyRef,
  projectThreads,
  navigate,
  handleNewThread,
}: CSuiteEnvironmentWorkspaceProps) {
  const canOperate = readEnvironmentScope(environmentId, AuthOrchestrationOperateScope);
  const environment = useEnvironment(environmentId);
  const connected =
    environment?.connection.phase === "connected" && environment.serverConfig !== null;
  const settings = useEnvironmentSettings(environmentId);
  const providers =
    useAtomValue(serverEnvironment.providersValueAtom(environmentId)) ?? EMPTY_SERVER_PROVIDERS;
  const tasksQuery = useEnvironmentQuery(
    connected ? serverEnvironment.scheduledTasksLive({ environmentId, input: {} }) : null,
  );

  const upsertTask = useAtomCommand(serverEnvironment.upsertScheduledTask, {
    reportFailure: false,
  });
  const setTaskEnabled = useAtomCommand(serverEnvironment.setScheduledTaskEnabled, {
    reportFailure: false,
  });
  const runTaskNow = useAtomCommand(serverEnvironment.runScheduledTaskNow, {
    reportFailure: false,
  });
  const createThread = useOrchestrationCommand(threadEnvironment.create, {
    reportFailure: false,
  });
  const startThreadTurn = useOrchestrationCommand(threadEnvironment.startTurn, {
    reportFailure: false,
  });

  const allTasks = tasksQuery.data?.tasks ?? [];
  const projectTasks = activeProject
    ? allTasks.filter((task) => task.projectId === activeProject.id)
    : allTasks;

  const taskByTwinId = new Map<ExecutiveTwinId, ScheduledTask>();
  const taskByRevenueId = new Map<RevenuePipelineId, ScheduledTask>();
  for (const task of projectTasks) {
    const matchedRevenue = matchRevenuePipelineForTask(task);
    if (matchedRevenue && !taskByRevenueId.has(matchedRevenue.id)) {
      taskByRevenueId.set(matchedRevenue.id, task);
    }
    const matched = matchExecutiveTwinForTask(task);
    if (matched && !taskByTwinId.has(matched.id)) {
      taskByTwinId.set(matched.id, task);
    }
  }

  const threadsByTwinId = new Map<
    ExecutiveTwinId | "boardroom",
    Array<(typeof projectThreads)[number]>
  >();
  for (const thread of projectThreads) {
    const matched = matchExecutiveTwinForThread(thread);
    if (!matched) continue;
    const key = matched === "boardroom" ? "boardroom" : matched.id;
    const list = threadsByTwinId.get(key) ?? [];
    list.push(thread);
    threadsByTwinId.set(key, list);
  }

  const telemetry = summarizeCSuiteTelemetry({
    twins: KGU_EXECUTIVE_TWINS,
    tasks: projectTasks,
    threads: projectThreads,
    browserProfiles: resolvedBrowserProfiles,
  });

  const providerInstances = providerInstanceEntriesFor(
    providers,
    settings,
    activeProject?.id ?? null,
  );
  const defaultModelSelection: ModelSelection = scheduledTaskDefaultModel(
    settings,
    activeProject ?? null,
    providerInstances,
  ) ?? {
    instanceId: ProviderInstanceId.make("claudeAgent:default"),
    model: "claude-sonnet-4-5",
  };

  const selectedMission: BoardroomMissionPreset =
    KGU_BOARDROOM_MISSIONS.find((mission) => mission.id === selectedMissionId) ??
    KGU_BOARDROOM_MISSIONS[0]!;

  const reportError = (title: string, error: unknown) => {
    toastManager.add(
      stackedThreadToast({
        type: "error",
        title,
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
      }),
    );
  };

  const reportSuccess = (title: string, description: string) => {
    toastManager.add({
      type: "success",
      title,
      description,
    });
  };

  const provisionBrowserProfiles = async () => {
    await persistClientSettingsUpdate((current) => ({
      ...current,
      browserProfiles: mergeExecutiveBrowserProfiles(current.browserProfiles),
    }));
  };

  const buildTwinUpsertPayload = (
    twin: ExecutiveTwinDefinition,
    existingTask: ScheduledTask | undefined,
    enabled: boolean,
    overrideMinutes?: number,
    overrideIsolation?: ExecutiveWorkspaceIsolationMode,
  ): ScheduledTaskUpsertInput | null => {
    if (!activeProject) return null;
    const existingEveryMinutes =
      existingTask?.schedule.type === "interval"
        ? Math.max(1, Math.round(existingTask.schedule.everyMs / 60_000))
        : undefined;
    const minutes =
      overrideMinutes ??
      intervalByTwin[twin.id] ??
      existingEveryMinutes ??
      twin.defaultIntervalMinutes;
    const isolationMode =
      overrideIsolation ?? isolationByTwin[twin.id] ?? resolveTaskIsolationMode(existingTask, twin);
    const runtimeMode =
      clampManagedRuntimeMode(environment?.serverConfig?.managedPolicy, "full-access") ??
      "full-access";

    return {
      ...(existingTask ? { id: existingTask.id } : {}),
      title: buildExecutiveScheduledTaskTitle(twin) as ScheduledTaskUpsertInput["title"],
      prompt: twin.autonomousPrompt as ScheduledTaskUpsertInput["prompt"],
      enabled,
      schedule: {
        type: "interval",
        everyMs: minutes * 60_000,
      },
      projectId: activeProject.id,
      threadId: existingTask?.threadId ?? null,
      workspaceStrategy: buildExecutiveWorkspaceStrategy(twin, isolationMode, "HEAD"),
      modelSelection: existingTask?.modelSelection ?? defaultModelSelection,
      runtimeMode,
      interactionMode: existingTask?.interactionMode ?? "default",
    };
  };

  const handleToggleTwin24x7 = async (twin: ExecutiveTwinDefinition, nextEnabled: boolean) => {
    if (!activeProject || !canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction(`toggle:${twin.id}`);

    await settlePromise(() => provisionBrowserProfiles());

    const existing = taskByTwinId.get(twin.id);
    if (existing) {
      const result = await setTaskEnabled({
        environmentId,
        input: { id: existing.id, enabled: nextEnabled },
      });
      busyRef.current = false;
      setBusyAction(null);
      if (result._tag === "Failure") {
        if (!isAtomCommandInterrupted(result)) {
          reportError(
            `Could not update ${twin.role} Digital Twin`,
            squashAtomCommandFailure(result),
          );
        }
        return;
      }
      reportSuccess(
        `${twin.tag} ${nextEnabled ? "Activated 24/7" : "Paused"}`,
        nextEnabled
          ? `${twin.title} is now running autonomously on ${twin.workstation.hostname}.`
          : `${twin.title} 24/7 loop is paused.`,
      );
      return;
    }

    const payload = buildTwinUpsertPayload(twin, undefined, nextEnabled);
    if (!payload) {
      busyRef.current = false;
      setBusyAction(null);
      return;
    }
    const result = await upsertTask({ environmentId, input: payload });
    busyRef.current = false;
    setBusyAction(null);
    if (result._tag === "Failure") {
      if (!isAtomCommandInterrupted(result)) {
        reportError(`Could not deploy ${twin.role} Digital Twin`, squashAtomCommandFailure(result));
      }
      return;
    }
    reportSuccess(
      `${twin.tag} Deployed 24/7`,
      `${twin.title} is live on ${twin.workstation.hostname} (every ${intervalByTwin[twin.id] ?? twin.defaultIntervalMinutes}m).`,
    );
  };

  const handleIntervalChange = async (twin: ExecutiveTwinDefinition, minutes: number) => {
    setIntervalByTwin((prev) => ({ ...prev, [twin.id]: minutes }));
    const existing = taskByTwinId.get(twin.id);
    if (!existing || !canOperate || busyRef.current) return;
    const payload = buildTwinUpsertPayload(twin, existing, existing.enabled, minutes);
    if (!payload) return;
    busyRef.current = true;
    setBusyAction(`interval:${twin.id}`);
    const result = await upsertTask({ environmentId, input: payload });
    busyRef.current = false;
    setBusyAction(null);
    if (result._tag === "Failure" && !isAtomCommandInterrupted(result)) {
      reportError(`Could not update ${twin.role} cadence`, squashAtomCommandFailure(result));
    }
  };

  const handleIsolationChange = async (
    twin: ExecutiveTwinDefinition,
    mode: ExecutiveWorkspaceIsolationMode,
  ) => {
    setIsolationByTwin((prev) => ({ ...prev, [twin.id]: mode }));
    const existing = taskByTwinId.get(twin.id);
    if (!existing || !canOperate || busyRef.current) return;
    const payload = buildTwinUpsertPayload(twin, existing, existing.enabled, undefined, mode);
    if (!payload) return;
    busyRef.current = true;
    setBusyAction(`isolation:${twin.id}`);
    const result = await upsertTask({ environmentId, input: payload });
    busyRef.current = false;
    setBusyAction(null);
    if (result._tag === "Failure" && !isAtomCommandInterrupted(result)) {
      reportError(
        `Could not update ${twin.role} workstation mode`,
        squashAtomCommandFailure(result),
      );
      return;
    }
    reportSuccess(
      `${twin.tag} Workstation Updated`,
      mode === "worktree"
        ? `${twin.workstation.hostname} now runs in its own isolated git worktree checkout.`
        : `${twin.workstation.hostname} now runs on the shared project root checkout.`,
    );
  };

  const handleRunTwinPulseNow = async (twin: ExecutiveTwinDefinition) => {
    if (!activeProject || !canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction(`pulse:${twin.id}`);

    await settlePromise(() => provisionBrowserProfiles());

    let taskId = taskByTwinId.get(twin.id)?.id;
    if (!taskId) {
      const payload = buildTwinUpsertPayload(twin, undefined, true);
      if (!payload) {
        busyRef.current = false;
        setBusyAction(null);
        return;
      }
      const created = await upsertTask({ environmentId, input: payload });
      if (created._tag === "Failure") {
        busyRef.current = false;
        setBusyAction(null);
        if (!isAtomCommandInterrupted(created)) {
          reportError(
            `Could not deploy ${twin.role} Digital Twin`,
            squashAtomCommandFailure(created),
          );
        }
        return;
      }
      taskId = created.value.task.id;
    }

    const runResult = await runTaskNow({ environmentId, input: { id: taskId } });
    busyRef.current = false;
    setBusyAction(null);
    if (runResult._tag === "Failure") {
      if (!isAtomCommandInterrupted(runResult)) {
        reportError(`Could not trigger ${twin.role} pulse`, squashAtomCommandFailure(runResult));
      }
      return;
    }
    reportSuccess(
      `${twin.tag} Autonomous Pulse Dispatched`,
      `${twin.title} is executing an immediate cycle on ${twin.workstation.hostname}.`,
    );
  };

  const handleDeployAllTwins = async () => {
    if (!activeProject || !canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction("deploy-all");

    await settlePromise(() => provisionBrowserProfiles());

    let failedCount = 0;
    for (const twin of KGU_EXECUTIVE_TWINS) {
      const existing = taskByTwinId.get(twin.id);
      const payload = buildTwinUpsertPayload(twin, existing, true, undefined, "worktree");
      if (!payload) continue;
      const result = await upsertTask({ environmentId, input: payload });
      if (result._tag === "Failure") {
        failedCount += 1;
      }
    }

    busyRef.current = false;
    setBusyAction(null);
    if (failedCount > 0) {
      reportError(
        "Partial C-Suite activation",
        `${KGU_EXECUTIVE_TWINS.length - failedCount} of ${KGU_EXECUTIVE_TWINS.length} executive twins activated.`,
      );
      return;
    }
    reportSuccess(
      "KGU International C-Suite + 6 Executive Computers Online 24/7",
      `All 6 Digital Twins (CEO, CTO, CFO, COO, CRO, CISO) now have isolated worktree computers, dedicated browser profiles, and Paper MCP enabled on ${activeProject.title}.`,
    );
  };

  const handleProvisionAllComputers = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyAction("provision-computers");
    await settlePromise(() => provisionBrowserProfiles());

    if (activeProject && canOperate) {
      for (const twin of KGU_EXECUTIVE_TWINS) {
        setIsolationByTwin((prev) => ({ ...prev, [twin.id]: "worktree" }));
        const existing = taskByTwinId.get(twin.id);
        if (!existing) continue;
        const payload = buildTwinUpsertPayload(
          twin,
          existing,
          existing.enabled,
          undefined,
          "worktree",
        );
        if (payload) {
          await upsertTask({ environmentId, input: payload });
        }
      }
    }

    busyRef.current = false;
    setBusyAction(null);
    reportSuccess(
      "6 Dedicated Executive Computers Provisioned",
      "Created persistent isolated browser profiles (kgu-ceo-computer through kgu-ciso-computer), enabled isolated git worktree checkouts, and linked Paper MCP.",
    );
  };

  const handlePauseAllTwins = async () => {
    if (!canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction("pause-all");
    for (const twin of KGU_EXECUTIVE_TWINS) {
      const existing = taskByTwinId.get(twin.id);
      if (existing?.enabled) {
        await setTaskEnabled({ environmentId, input: { id: existing.id, enabled: false } });
      }
    }
    busyRef.current = false;
    setBusyAction(null);
    reportSuccess("C-Suite Standby", "All 24/7 autonomous C-Suite schedules have been paused.");
  };

  const handleRunAllPulsesNow = async () => {
    if (!activeProject || !canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction("pulse-all");
    await settlePromise(() => provisionBrowserProfiles());
    for (const twin of KGU_EXECUTIVE_TWINS) {
      const existing = taskByTwinId.get(twin.id);
      if (existing) {
        await runTaskNow({ environmentId, input: { id: existing.id } });
      }
    }
    busyRef.current = false;
    setBusyAction(null);
    reportSuccess(
      "C-Suite Global Pulse Triggered",
      "All deployed KGU Executive Digital Twins are running an immediate operational sweep on their workstations.",
    );
  };

  const launchExecutiveSession = async (input: {
    readonly title: string;
    readonly prompt: string;
    readonly mode: "live" | "draft";
  }) => {
    if (!activeProject || !environmentId || busyRef.current) return;
    const projectRef = scopeProjectRef(environmentId, activeProject.id);

    await settlePromise(() => provisionBrowserProfiles());

    if (input.mode === "draft" || !canOperate) {
      await handleNewThread(projectRef, { prompt: input.prompt });
      return;
    }

    busyRef.current = true;
    setBusyAction("launch-thread");
    const createdAt = newExecutiveTimestamp();
    const threadId = newThreadId();
    const runtimeMode =
      clampManagedRuntimeMode(environment?.serverConfig?.managedPolicy, "full-access") ??
      "full-access";

    const createResult = await createThread({
      environmentId,
      input: {
        threadId,
        projectId: activeProject.id,
        title: input.title,
        modelSelection: defaultModelSelection,
        runtimeMode,
        interactionMode: "default",
        branch: null,
        worktreePath: null,
        createdAt,
      },
    });

    if (createResult._tag === "Failure") {
      busyRef.current = false;
      setBusyAction(null);
      await handleNewThread(projectRef, { prompt: input.prompt });
      return;
    }

    const startResult = await startThreadTurn({
      environmentId,
      input: {
        threadId,
        message: {
          messageId: newMessageId(),
          role: "user",
          text: input.prompt,
          attachments: [],
        },
        modelSelection: defaultModelSelection,
        titleSeed: input.title,
        runtimeMode,
        interactionMode: "default",
        createdAt,
      },
    });

    if (startResult._tag === "Failure") {
      busyRef.current = false;
      setBusyAction(null);
      if (!isAtomCommandInterrupted(startResult)) {
        reportError("Could not start executive turn", squashAtomCommandFailure(startResult));
      }
      return;
    }

    const threadRef = scopeThreadRef(environmentId, threadId);
    await settlePromise(() => waitForThreadShell(threadRef));
    busyRef.current = false;
    setBusyAction(null);
    await navigate({
      to: "/$environmentId/$threadId",
      params: buildThreadRouteParams(threadRef),
    });
  };

  const handleDispatchBoardroomOrTwin = async (mode: "live" | "draft") => {
    if (targetTwinOrBoardroom === "boardroom") {
      const prompt = buildBoardroomSwarmPrompt(selectedMission, boardroomDirective);
      const title = `${KGU_BOARDROOM_TAG} ${selectedMission.title}`;
      await launchExecutiveSession({ title, prompt, mode });
      return;
    }
    const twin = getExecutiveTwinById(targetTwinOrBoardroom);
    const prompt = buildExecutiveThreadPrompt(twin, boardroomDirective);
    const title = boardroomDirective.trim()
      ? `${twin.tag} ${boardroomDirective.trim().slice(0, 64)}`
      : `${twin.tag} ${twin.title} · Executive Session`;
    await launchExecutiveSession({ title, prompt, mode });
  };

  const buildRevenueUpsertPayload = (
    pipeline: RevenuePipelineDefinition,
    existingTask: ScheduledTask | undefined,
    enabled: boolean,
  ): ScheduledTaskUpsertInput | null => {
    if (!activeProject) return null;
    const leadTwin = getExecutiveTwinById(pipeline.leadTwinId);
    const runtimeMode =
      clampManagedRuntimeMode(environment?.serverConfig?.managedPolicy, "full-access") ??
      "full-access";
    return {
      ...(existingTask ? { id: existingTask.id } : {}),
      title: buildRevenueScheduledTaskTitle(pipeline) as ScheduledTaskUpsertInput["title"],
      prompt: pipeline.autonomousSchedulePrompt as ScheduledTaskUpsertInput["prompt"],
      enabled,
      schedule: {
        type: "interval",
        everyMs: pipeline.defaultIntervalMinutes * 60_000,
      },
      projectId: activeProject.id,
      threadId: existingTask?.threadId ?? null,
      workspaceStrategy: buildExecutiveWorkspaceStrategy(leadTwin, "worktree", "HEAD"),
      modelSelection: existingTask?.modelSelection ?? defaultModelSelection,
      runtimeMode,
      interactionMode: existingTask?.interactionMode ?? "default",
    };
  };

  const handleToggleRevenuePipeline = async (
    pipeline: RevenuePipelineDefinition,
    nextEnabled: boolean,
  ) => {
    if (!activeProject || !canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction(`revenue:${pipeline.id}`);
    await settlePromise(() => provisionBrowserProfiles());

    const existing = taskByRevenueId.get(pipeline.id);
    if (existing) {
      const result = await setTaskEnabled({
        environmentId,
        input: { id: existing.id, enabled: nextEnabled },
      });
      busyRef.current = false;
      setBusyAction(null);
      if (result._tag === "Failure") {
        if (!isAtomCommandInterrupted(result)) {
          reportError("Could not update revenue pipeline", squashAtomCommandFailure(result));
        }
        return;
      }
      reportSuccess(
        `${pipeline.tag} ${nextEnabled ? "24/7 Autopilot Enabled" : "Paused"}`,
        `${pipeline.title} (${pipeline.targetMrrLabel}) is now ${nextEnabled ? "running 24/7" : "paused"}.`,
      );
      return;
    }

    const payload = buildRevenueUpsertPayload(pipeline, undefined, nextEnabled);
    if (!payload) {
      busyRef.current = false;
      setBusyAction(null);
      return;
    }
    const result = await upsertTask({ environmentId, input: payload });
    busyRef.current = false;
    setBusyAction(null);
    if (result._tag === "Failure") {
      if (!isAtomCommandInterrupted(result)) {
        reportError("Could not deploy revenue pipeline", squashAtomCommandFailure(result));
      }
      return;
    }
    reportSuccess(
      `${pipeline.tag} Revenue Autopilot Live`,
      `${pipeline.title} (${pipeline.pricingModel}) is now scheduled 24/7.`,
    );
  };

  const handleActivateAllRevenuePipelines = async () => {
    if (!activeProject || !canOperate || busyRef.current) return;
    busyRef.current = true;
    setBusyAction("activate-all-revenue");
    await settlePromise(() => provisionBrowserProfiles());

    for (const pipeline of KGU_REVENUE_PIPELINES) {
      const existing = taskByRevenueId.get(pipeline.id);
      const payload = buildRevenueUpsertPayload(pipeline, existing, true);
      if (payload) {
        await upsertTask({ environmentId, input: payload });
      }
    }

    busyRef.current = false;
    setBusyAction(null);
    reportSuccess(
      "All 4 KGU Revenue Streams Active 24/7",
      `Targeting $${KGU_TOTAL_TARGET_MRR_USD.toLocaleString()}/mo MRR ($${KGU_TOTAL_TARGET_ARR_USD.toLocaleString()} ARR) across all 6 Executive Computers.`,
    );
  };

  const handleCopyRevenuePitch = async (pipeline: RevenuePipelineDefinition) => {
    await settlePromise(() => navigator.clipboard.writeText(pipeline.clientPitchTemplate));
    reportSuccess(
      `${pipeline.tag} Client Pitch Copied`,
      `Ready-to-send client proposal & pricing (${pipeline.pricingModel}) copied to clipboard.`,
    );
  };

  return (
    <AppRouteModal label="KGU International C-Suite Digital Twins">
      <div {...contentArea} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b ps-5 pe-2 py-1.5">
          <div className="flex min-w-0 items-center gap-3">
            <WorkspaceBreadcrumb ariaLabel="KGU C-Suite breadcrumb">
              <WorkspaceBreadcrumbItem>
                <span className="inline-flex items-center gap-1.5 font-semibold tracking-tight">
                  <CrownIcon className="size-4 text-warning" />
                  <span>KGU International</span>
                </span>
              </WorkspaceBreadcrumbItem>
              <WorkspaceBreadcrumbSeparator />
              <WorkspaceBreadcrumbItem current>
                <span>C-Suite Digital Twins & Dedicated Computers</span>
              </WorkspaceBreadcrumbItem>
            </WorkspaceBreadcrumb>
            <Badge
              variant={telemetry.active24x7Count === telemetry.totalTwins ? "success" : "info"}
            >
              {telemetry.active24x7Count}/{telemetry.totalTwins} Active 24/7
            </Badge>
            <Badge variant="outline" size="sm">
              Paper MCP Ready
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {environments.length > 1 ? (
              <Select
                value={environmentId}
                onValueChange={(value) => onSelectEnvironment(value as EnvironmentId)}
              >
                <SelectTrigger size="compact" variant="ghost" aria-label="Environment">
                  <SelectValue>{activeEnvironmentLabel}</SelectValue>
                </SelectTrigger>
                <SelectPopup align="end">
                  {environments.map((entry) => (
                    <SelectItem key={entry.environmentId} value={entry.environmentId}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            ) : null}

            {environmentProjects.length > 0 ? (
              <Select
                value={activeProject?.id ?? ""}
                onValueChange={(value) => onSelectProject(value as ProjectId)}
              >
                <SelectTrigger size="compact" aria-label="Active workspace project">
                  <SelectValue>{activeProject?.title ?? "Select project"}</SelectValue>
                </SelectTrigger>
                <SelectPopup align="end">
                  {environmentProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.title}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            ) : null}

            <Link to="/settings/scheduled-tasks">
              <Button size="xs" variant="ghost">
                <CalendarClockIcon />
                Schedules
              </Button>
            </Link>
            <AppRouteModalClose />
          </div>
        </header>

        <ScrollArea className="min-h-0 flex-1">
          <WorkspacePageContainer width="wide">
            {!activeProject ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <BriefcaseBusinessIcon />
                  </EmptyMedia>
                  <EmptyTitle>Add a KGU International project workspace</EmptyTitle>
                  <EmptyDescription>
                    Add or select a project workspace so the C-Suite Digital Twins can run 24/7
                    autonomous schedules, inspect code, and orchestrate subagents on their own
                    workstations.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="space-y-6 pb-8">
                <section className="rounded-xl border bg-card/50 p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold tracking-tight text-foreground">
                          Sovereign C-Suite Digital Twins · 6 Dedicated Computers + Paper MCP
                        </h2>
                        <Badge variant="secondary" size="sm">
                          NHIL Protocol Enabled
                        </Badge>
                        <Badge variant="outline" size="sm">
                          Paper MCP ({PAPER_MCP_ENDPOINT})
                        </Badge>
                      </div>
                      <p className="max-w-3xl text-sm text-muted-foreground">
                        Every executive twin runs on its own isolated workstation computer (isolated
                        git worktree filesystem, dedicated persistent browser profile, terminal,
                        device simulator access, and Paper MCP canvas) on{" "}
                        <span className="font-medium text-foreground">{activeProject.title}</span>.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        disabled={!canOperate || busyAction !== null}
                        onClick={() => void handleDeployAllTwins()}
                      >
                        <RocketIcon />
                        {telemetry.active24x7Count === telemetry.totalTwins
                          ? "Sync 24/7 C-Suite & Computers"
                          : "Activate All 6 Twins & Computers 24/7"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyAction !== null}
                        onClick={() => void handleProvisionAllComputers()}
                      >
                        <LaptopIcon />
                        Provision 6 Computers
                      </Button>
                      {telemetry.deployedCount > 0 ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!canOperate || busyAction !== null}
                          onClick={() => void handleRunAllPulsesNow()}
                        >
                          <ZapIcon />
                          Pulse All Now
                        </Button>
                      ) : null}
                      {telemetry.active24x7Count > 0 ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={!canOperate || busyAction !== null}
                          onClick={() => void handlePauseAllTwins()}
                        >
                          <PauseCircleIcon />
                          Standby All
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-5">
                    <div className="rounded-lg border bg-background/60 px-3 py-2.5">
                      <span className="text-xs text-muted-foreground">24/7 Autonomy Coverage</span>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-lg font-semibold text-foreground">
                          {telemetry.coveragePercent}%
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {telemetry.active24x7Count}/{telemetry.totalTwins} online
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg border bg-background/60 px-3 py-2.5">
                      <span className="text-xs text-muted-foreground">Dedicated Computers</span>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-lg font-semibold text-foreground">
                          {telemetry.provisionedBrowserCount}/{telemetry.totalTwins}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {telemetry.isolatedWorktreeCount} worktrees
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg border bg-background/60 px-3 py-2.5">
                      <span className="text-xs text-muted-foreground">Autonomous Cycles Run</span>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-lg font-semibold text-foreground">
                          {telemetry.totalAutonomousRuns}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {telemetry.runningNowCount > 0
                            ? `${telemetry.runningNowCount} running`
                            : "Ready"}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg border bg-background/60 px-3 py-2.5">
                      <span className="text-xs text-muted-foreground">Next Autonomous Pulse</span>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {telemetry.nextPulseAt ? (
                            <ScheduledRelativeLabel value={telemetry.nextPulseAt} />
                          ) : (
                            "Not scheduled"
                          )}
                        </span>
                        <span className="text-xs text-muted-foreground">24/7 loop</span>
                      </div>
                    </div>

                    <div className="rounded-lg border bg-background/60 px-3 py-2.5">
                      <span className="text-xs text-muted-foreground">Executive Sessions</span>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-lg font-semibold text-foreground">
                          {telemetry.executiveThreadCount}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {threadsByTwinId.get("boardroom")?.length ?? 0} boardroom
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border bg-card/50 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <BotIcon className="size-4 text-warning" />
                        <span>Executive Boardroom & Multi-Computer Swarm Dispatcher</span>
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Convene the full C-Suite swarm across all 6 isolated worktree computers and
                        Paper MCP, or dispatch a direct 1-on-1 mandate to a single executive
                        workstation.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        value={targetTwinOrBoardroom}
                        onValueChange={(value) =>
                          setTargetTwinOrBoardroom(value as "boardroom" | ExecutiveTwinId)
                        }
                      >
                        <SelectTrigger size="sm" aria-label="Directive recipient">
                          <SelectValue>
                            {targetTwinOrBoardroom === "boardroom"
                              ? "Full C-Suite Boardroom Swarm (6 Workstations)"
                              : `${getExecutiveTwinById(targetTwinOrBoardroom).tag} ${getExecutiveTwinById(targetTwinOrBoardroom).title}`}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectPopup align="end">
                          <SelectItem value="boardroom">
                            Full C-Suite Boardroom Swarm (6 Workstations)
                          </SelectItem>
                          {KGU_EXECUTIVE_TWINS.map((twin) => (
                            <SelectItem key={twin.id} value={twin.id}>
                              {twin.tag} {twin.title} ({twin.workstation.hostname})
                            </SelectItem>
                          ))}
                        </SelectPopup>
                      </Select>
                    </div>
                  </div>

                  {targetTwinOrBoardroom === "boardroom" ? (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {KGU_BOARDROOM_MISSIONS.map((mission) => {
                        const isSelected = mission.id === selectedMission.id;
                        return (
                          <button
                            key={mission.id}
                            type="button"
                            onClick={() => setSelectedMissionId(mission.id)}
                            className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                              isSelected
                                ? "border-primary bg-primary/5"
                                : "border-border bg-background/50 hover:bg-accent/40"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-semibold text-foreground">
                                  {mission.title}
                                </span>
                                {isSelected ? (
                                  <CheckCircle2Icon className="size-3.5 shrink-0 text-primary" />
                                ) : null}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {mission.subtitle}
                              </p>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-1">
                              {mission.participatingTwinIds.map((twinId) => (
                                <Badge key={twinId} variant="outline" size="sm">
                                  {twinId.toUpperCase()}
                                </Badge>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="space-y-2.5">
                    <Textarea
                      size="sm"
                      rows={2}
                      value={boardroomDirective}
                      onChange={(event) => setBoardroomDirective(event.target.value)}
                      placeholder={
                        targetTwinOrBoardroom === "boardroom"
                          ? "Optional Chairman/Founder directive for the C-Suite Boardroom Swarm (e.g. 'Design a new KGU enterprise dashboard in Paper MCP, implement it in CTO's isolated worktree computer, and verify in CRO's browser profile')..."
                          : `Enter direct executive mandate for ${getExecutiveTwinById(targetTwinOrBoardroom).title} on ${getExecutiveTwinById(targetTwinOrBoardroom).workstation.hostname}...`
                      }
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        Subagents execute in parallel worktrees via{" "}
                        <code className="font-mono text-foreground">
                          delegate_task(isolation: &quot;worktree&quot;)
                        </code>{" "}
                        with dedicated browser tabs and{" "}
                        <code className="font-mono text-foreground">paper</code> MCP.
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="xs"
                          variant="outline"
                          disabled={busyAction !== null}
                          onClick={() => void handleDispatchBoardroomOrTwin("draft")}
                        >
                          <MessageSquarePlusIcon />
                          Open in Composer
                        </Button>
                        <Button
                          size="xs"
                          disabled={busyAction !== null}
                          onClick={() => void handleDispatchBoardroomOrTwin("live")}
                        >
                          <SendIcon />
                          {targetTwinOrBoardroom === "boardroom"
                            ? "Convene C-Suite Swarm Now"
                            : `Dispatch to ${getExecutiveTwinById(targetTwinOrBoardroom).role} Computer`}
                        </Button>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border bg-card/50 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                          <DollarSignIcon className="size-4 text-success" />
                          <span>
                            KGU Sovereign Revenue & Monetization Engine ($
                            {KGU_TOTAL_TARGET_MRR_USD.toLocaleString()}/mo Target MRR · $
                            {(KGU_TOTAL_TARGET_ARR_USD / 1_000_000).toFixed(2)}M ARR)
                          </span>
                        </h3>
                        <Badge variant="success" size="sm">
                          {telemetry.activeRevenuePipelinesCount}/{telemetry.totalRevenuePipelines}{" "}
                          Autopilot Streams
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Turn your 6 Executive Computers and Paper MCP Studio into 4 immediate
                        cashflow streams. Click &quot;Launch Money-Making Swarm&quot; to build the
                        sales assets, ROI calculators, and checkout flows in an isolated worktree,
                        or copy the client pitch to close deals today.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="xs"
                        disabled={!canOperate || busyAction !== null}
                        onClick={() => void handleActivateAllRevenuePipelines()}
                      >
                        <RocketIcon />
                        Activate All 4 Revenue Streams 24/7
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 md:grid-cols-2">
                    {KGU_REVENUE_PIPELINES.map((pipeline) => {
                      const revTask = taskByRevenueId.get(pipeline.id);
                      const isRevEnabled = Boolean(revTask?.enabled);
                      const leadTwin = getExecutiveTwinById(pipeline.leadTwinId);

                      return (
                        <div
                          key={pipeline.id}
                          className="flex flex-col justify-between rounded-lg border bg-background/70 p-3.5 space-y-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <Badge variant="success" size="sm">
                                    {pipeline.pricingModel}
                                  </Badge>
                                  <Badge variant="outline" size="sm">
                                    {pipeline.tag}
                                  </Badge>
                                  <span className="text-xs font-medium text-muted-foreground">
                                    Target: {pipeline.targetMrrLabel}
                                  </span>
                                </div>
                                <h4 className="text-sm font-semibold text-foreground">
                                  {pipeline.title}
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {pipeline.category} · Lead Computer:{" "}
                                  {leadTwin.workstation.hostname}
                                </p>
                              </div>

                              <Switch
                                checked={isRevEnabled}
                                disabled={!canOperate || busyAction !== null}
                                onCheckedChange={(checked) =>
                                  void handleToggleRevenuePipeline(pipeline, Boolean(checked))
                                }
                                aria-label={`Toggle ${pipeline.title} 24/7 revenue autopilot`}
                              />
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {pipeline.deliverables.map((item) => (
                                <Badge key={item} variant="secondary" size="sm">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                            <div className="flex flex-wrap gap-1">
                              {pipeline.participatingTwinIds.map((twinId) => (
                                <Badge key={twinId} variant="outline" size="sm">
                                  {twinId.toUpperCase()}
                                </Badge>
                              ))}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => void handleCopyRevenuePitch(pipeline)}
                              >
                                Copy Client Pitch
                              </Button>
                              <Button
                                size="xs"
                                disabled={busyAction !== null}
                                onClick={() =>
                                  void launchExecutiveSession({
                                    title: `${pipeline.tag} ${pipeline.title}`,
                                    prompt: pipeline.executionPrompt,
                                    mode: "live",
                                  })
                                }
                              >
                                <DollarSignIcon />
                                Launch Money-Making Swarm
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <LayersIcon className="size-4 text-muted-foreground" />
                      <span>Executive C-Suite Digital Twins & Dedicated Computers (6)</span>
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      Each twin runs on its own isolated workstation checkout + dedicated browser
                      profile
                    </span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {KGU_EXECUTIVE_TWINS.map((twin) => {
                      const task = taskByTwinId.get(twin.id);
                      const isEnabled = Boolean(task?.enabled);
                      const existingMinutes =
                        task?.schedule.type === "interval"
                          ? Math.max(1, Math.round(task.schedule.everyMs / 60_000))
                          : undefined;
                      const currentInterval =
                        intervalByTwin[twin.id] ?? existingMinutes ?? twin.defaultIntervalMinutes;
                      const currentIsolation =
                        isolationByTwin[twin.id] ?? resolveTaskIsolationMode(task, twin);
                      const hasBrowserProfile = resolvedBrowserProfiles.some(
                        (profile) => profile.id === twin.workstation.browserProfileId,
                      );
                      const twinThreads = threadsByTwinId.get(twin.id) ?? [];

                      return (
                        <div
                          key={twin.id}
                          className="flex flex-col justify-between rounded-xl border bg-card/70 p-4 shadow-xs/5"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background">
                                  {twinIcon(twin.id)}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-sm font-semibold text-foreground">
                                      {twin.role}
                                    </span>
                                    <Badge variant="outline" size="sm">
                                      {twin.tag}
                                    </Badge>
                                    {isEnabled ? (
                                      <Badge variant="success" size="sm">
                                        24/7 Active
                                      </Badge>
                                    ) : task ? (
                                      <Badge variant="warning" size="sm">
                                        Standby
                                      </Badge>
                                    ) : (
                                      <Badge variant="secondary" size="sm">
                                        Ready
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="truncate text-xs font-medium text-foreground/90">
                                    {twin.title}
                                  </p>
                                  <p className="truncate text-xs text-muted-foreground">
                                    {twin.codename} · {twin.department}
                                  </p>
                                </div>
                              </div>

                              <Switch
                                checked={isEnabled}
                                disabled={!canOperate || busyAction !== null}
                                onCheckedChange={(checked) =>
                                  void handleToggleTwin24x7(twin, Boolean(checked))
                                }
                                aria-label={`Toggle ${twin.title} 24/7 autonomous loop`}
                              />
                            </div>

                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {twin.mandate}
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              {twin.kpis.map((kpi) => (
                                <Badge key={kpi} variant="secondary" size="sm">
                                  {kpi}
                                </Badge>
                              ))}
                            </div>

                            <div className="rounded-lg border bg-background/60 p-2.5 space-y-2 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                  <LaptopIcon className="size-3.5 text-info" />
                                  <span>{twin.workstation.hostname}</span>
                                </span>
                                <Badge
                                  variant={hasBrowserProfile ? "success" : "outline"}
                                  size="sm"
                                >
                                  {hasBrowserProfile ? "Computer Ready" : "Profile Pending"}
                                </Badge>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 text-muted-foreground">
                                  <HardDriveIcon className="size-3" />
                                  <span>Filesystem</span>
                                </span>
                                <Select
                                  value={currentIsolation}
                                  onValueChange={(value) =>
                                    void handleIsolationChange(
                                      twin,
                                      value as ExecutiveWorkspaceIsolationMode,
                                    )
                                  }
                                >
                                  <SelectTrigger
                                    size="compact"
                                    variant="ghost"
                                    aria-label={`${twin.role} workstation filesystem mode`}
                                  >
                                    <SelectValue>
                                      {currentIsolation === "worktree"
                                        ? "Isolated Worktree Computer"
                                        : "Shared Root Checkout"}
                                    </SelectValue>
                                  </SelectTrigger>
                                  <SelectPopup align="end">
                                    <SelectItem value="worktree">
                                      Isolated Worktree Computer
                                    </SelectItem>
                                    <SelectItem value="root">Shared Root Checkout</SelectItem>
                                  </SelectPopup>
                                </Select>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground">Browser & MCP</span>
                                <span className="truncate font-mono text-foreground">
                                  {twin.workstation.browserProfileId} · Paper MCP
                                </span>
                              </div>
                            </div>

                            <div className="rounded-lg border bg-background/60 p-2.5 space-y-1.5 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground">Autonomous Cadence</span>
                                <Select
                                  value={String(currentInterval)}
                                  onValueChange={(value) =>
                                    void handleIntervalChange(twin, Number(value))
                                  }
                                >
                                  <SelectTrigger
                                    size="compact"
                                    variant="ghost"
                                    aria-label={`${twin.role} autonomous interval`}
                                  >
                                    <SelectValue>Every {currentInterval}m</SelectValue>
                                  </SelectTrigger>
                                  <SelectPopup align="end">
                                    {INTERVAL_OPTIONS.map((minutes) => (
                                      <SelectItem key={minutes} value={String(minutes)}>
                                        Every {minutes} minutes
                                      </SelectItem>
                                    ))}
                                  </SelectPopup>
                                </Select>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground">Last / Next Pulse</span>
                                <span className="font-medium text-foreground">
                                  {task ? (
                                    task.enabled && task.nextRunAt ? (
                                      <ScheduledRelativeLabel value={task.nextRunAt} />
                                    ) : (
                                      `Paused (every ${currentInterval}m)`
                                    )
                                  ) : (
                                    "Not deployed yet"
                                  )}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground">Execution Telemetry</span>
                                <div className="flex items-center gap-1.5">
                                  <Badge
                                    variant={statusBadgeVariant(task?.lastRunStatus ?? "never")}
                                    size="sm"
                                  >
                                    {task?.lastRunStatus ?? "idle"}
                                  </Badge>
                                  <span className="text-muted-foreground">
                                    {task?.runCount ?? 0} runs
                                  </span>
                                </div>
                              </div>
                            </div>

                            {twinThreads.length > 0 ? (
                              <div className="space-y-1">
                                <span className="text-xs font-medium text-muted-foreground">
                                  Recent Executive Threads ({twinThreads.length})
                                </span>
                                <div className="space-y-1">
                                  {twinThreads.slice(0, 2).map((thread) => (
                                    <Link
                                      key={thread.id}
                                      to="/$environmentId/$threadId"
                                      params={buildThreadRouteParams(
                                        scopeThreadRef(thread.environmentId, thread.id),
                                      )}
                                      className="flex items-center justify-between gap-2 rounded-md border bg-background/50 px-2.5 py-1.5 text-xs hover:bg-accent/50"
                                    >
                                      <span className="truncate text-foreground">
                                        {thread.title}
                                      </span>
                                      <ExternalLinkIcon className="size-3 shrink-0 text-muted-foreground" />
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={!canOperate || busyAction !== null}
                              onClick={() => void handleRunTwinPulseNow(twin)}
                            >
                              <PlayIcon />
                              Pulse Now
                            </Button>
                            <div className="flex items-center gap-1.5">
                              <Button
                                size="xs"
                                variant="outline"
                                disabled={busyAction !== null}
                                onClick={() =>
                                  void launchExecutiveSession({
                                    title: `${twin.tag} Boot Workstation (${twin.workstation.hostname})`,
                                    prompt: buildExecutiveWorkstationBootPrompt(twin),
                                    mode: "live",
                                  })
                                }
                              >
                                <LaptopIcon />
                                Boot Computer
                              </Button>
                              <Button
                                size="xs"
                                variant="secondary"
                                disabled={busyAction !== null}
                                onClick={() =>
                                  void launchExecutiveSession({
                                    title: `${twin.tag} ${twin.title} · Executive Session`,
                                    prompt: buildExecutiveThreadPrompt(twin),
                                    mode: "live",
                                  })
                                }
                              >
                                <BotIcon />
                                Summon {twin.role}
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </WorkspacePageContainer>
        </ScrollArea>
      </div>
    </AppRouteModal>
  );
}
