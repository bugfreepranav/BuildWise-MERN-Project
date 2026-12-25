import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import {
  ArrowRight,
  CloudUpload,
  FolderPlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { z } from "zod";
import { CONSTRUCTION_TYPES, type ConstructionType } from "../../shared/domain.js";
import Select from "../components/common/Select";
import EstimateCompareCard from "../components/dashboard/EstimateCompareCard";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ApiError } from "../services/api";
import {
  estimatesApi,
  projectsApi,
  type EstimateRecord,
  type ProjectRecord,
} from "../services/buildwiseApi";
import {
  buildCalculatorUrl,
  clearEstimateHistory,
  deleteEstimateFromHistory,
  loadEstimateHistory,
  type SavedEstimate,
} from "../utils/history";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const projectFormSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters."),
  location: z.string().trim().max(120).optional(),
  constructionType: z.enum(CONSTRUCTION_TYPES),
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

function EstimateComparisonChart({
  estimates,
}: {
  estimates: EstimateRecord[];
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const tickColor = isDark ? "#9e9a92" : "#6c6a64";
  const gridColor = isDark
    ? "rgba(250, 249, 245, 0.08)"
    : "rgba(20, 20, 19, 0.07)";

  if (estimates.length < 2) return null;

  const recent = estimates.slice(0, 6).reverse();
  const data = {
    labels: recent.map((e) =>
      e.label.length > 22 ? `${e.label.slice(0, 22)}...` : e.label
    ),
    datasets: [
      {
        label: "Estimated Cost (₹)",
        data: recent.map((e) => e.result.totalCost),
        backgroundColor: "#cc5b2b",
        borderRadius: 6,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    plugins: { legend: { display: false } },
    scales: {
      x: {
        ticks: { color: tickColor },
        grid: { display: false },
      },
      y: {
        grid: { color: gridColor },
        ticks: {
          color: tickColor,
          callback: (val) => {
            const n = Number(val);
            if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`;
            return `₹${Math.round(n / 1000)}K`;
          },
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-bw-border bg-bw-surface p-6">
      <h2 className="mb-4 font-display text-2xl font-normal text-bw-ink">
        Saved Estimate Cost Comparison
      </h2>
      <Bar data={data} options={options} />
    </div>
  );
}

function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [localSaved, setLocalSaved] = useState<SavedEstimate[]>(() =>
    loadEstimateHistory()
  );

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await projectsApi.list()).projects,
    enabled: Boolean(user),
  });

  const estimatesQuery = useQuery({
    queryKey: ["estimates", selectedProjectId],
    queryFn: async () =>
      (await estimatesApi.list(selectedProjectId || undefined)).estimates,
    enabled: Boolean(user),
  });

  const projectForm = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      location: "",
      constructionType: "Residential",
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      projectForm.reset({
        name: "",
        location: "",
        constructionType: "Residential",
      });
      toast.success("Project created.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to create project."
      );
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      projectsApi.update(id, { name }),
    onSuccess: () => {
      setEditingProjectId(null);
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.success("Project renamed.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to rename project."
      );
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: projectsApi.remove,
    onSuccess: (_res, deletedId) => {
      if (selectedProjectId === deletedId) {
        setSelectedProjectId("");
      }
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.info("Project removed (linked estimates preserved).");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete project."
      );
    },
  });

  const deleteEstimateMutation = useMutation({
    mutationFn: estimatesApi.remove,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.info("Estimate deleted.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete estimate."
      );
    },
  });

  const syncLocalMutation = useMutation({
    mutationFn: async (items: SavedEstimate[]) => {
      let syncedCount = 0;
      for (const item of items) {
        await estimatesApi.create({
          label: item.label,
          input: {
            area: item.result.area,
            type: item.result.type,
            quality: item.result.quality,
            locationTier: item.result.locationTier,
            floors: item.result.floors,
            includeContingency: item.result.includeContingency,
            ...(item.result.customRatePerSqft !== undefined
              ? { customRatePerSqft: item.result.customRatePerSqft }
              : {}),
          },
        });
        // Remove each draft right after it succeeds so retries never duplicate uploaded items.
        setLocalSaved(deleteEstimateFromHistory(item.id));
        syncedCount += 1;
      }
      return syncedCount;
    },
    onSuccess: (syncedCount) => {
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.success(
        `${syncedCount} local browser ${syncedCount === 1 ? "estimate" : "estimates"} synced to cloud.`
      );
    },
    onError: (err) => {
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.error(
        err instanceof ApiError
          ? `${err.message} Remaining drafts were kept locally for retry.`
          : "Failed to sync remaining local drafts. They were kept locally for retry."
      );
    },
  });

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-bw-canvas text-bw-muted">
        Loading dashboard...
      </div>
    );
  }

  if (user) {
    const projects: ProjectRecord[] = projectsQuery.data ?? [];
    const estimates: EstimateRecord[] = estimatesQuery.data ?? [];

    const avgCost =
      estimates.length > 0
        ? Math.round(
            estimates.reduce((sum, e) => sum + e.result.totalCost, 0) /
              estimates.length
          )
        : 0;
    const totalBuiltUp = estimates.reduce(
      (sum, e) => sum + e.result.totalArea,
      0
    );

    const handleCreateProject = (values: ProjectFormValues) => {
      createProjectMutation.mutate({
        name: values.name,
        location: values.location ?? "",
        constructionType: values.constructionType as ConstructionType,
      });
    };

    const getProjectName = (proj: EstimateRecord["project"]): string | null => {
      if (!proj) return null;
      return typeof proj === "string" ? proj : proj.name;
    };

    return (
      <div className="min-h-screen bg-bw-canvas px-6 py-12">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-bw-border pb-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-bw-accent">
                Cloud Workspace
              </span>
              <h1 className="mt-1 font-display text-4xl font-normal text-bw-ink">
                {user.name}&apos;s Workspace
              </h1>
              <p className="mt-1 text-sm text-bw-muted">
                Cloud-synced construction projects and server-verified BOQ
                estimates ({user.email}).
              </p>
            </div>
            <Link
              to="/calculator"
              className="rounded-lg bg-[#cc5b2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2491d]"
            >
              New Estimate
            </Link>
          </div>

          {localSaved.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#cc5b2b]/40 bg-bw-accent-soft p-5">
              <div className="text-sm text-bw-ink">
                You have{" "}
                <strong>
                  {localSaved.length}{" "}
                  {localSaved.length === 1 ? "estimate" : "estimates"}
                </strong>{" "}
                saved locally in this browser before signing in.
              </div>
              <button
                type="button"
                disabled={syncLocalMutation.isPending}
                onClick={() => syncLocalMutation.mutate(localSaved)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#cc5b2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#b2491d] disabled:opacity-60"
              >
                <CloudUpload size={16} />
                {syncLocalMutation.isPending
                  ? "Syncing..."
                  : "Sync Local Drafts to Cloud"}
              </button>
            </div>
          )}

          <div className="grid divide-y divide-bw-border overflow-hidden rounded-2xl border border-bw-border bg-bw-surface sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            <div className="p-6">
              <div className="font-mono text-xs uppercase text-bw-muted">
                Projects
              </div>
              <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
                {projects.length}
              </div>
            </div>
            <div className="p-6">
              <div className="font-mono text-xs uppercase text-bw-muted">
                Saved Estimates
              </div>
              <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
                {estimates.length}
              </div>
            </div>
            <div className="p-6">
              <div className="font-mono text-xs uppercase text-bw-muted">
                Average Cost
              </div>
              <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
                ₹ {avgCost.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="p-6">
              <div className="font-mono text-xs uppercase text-bw-muted">
                Total Built-up Area
              </div>
              <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
                {totalBuiltUp.toLocaleString("en-IN")} sq.ft
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-bw-border bg-bw-surface p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-normal text-bw-ink">
              <FolderPlus size={18} className="text-bw-accent" />
              Projects
            </h2>

            <form
              onSubmit={projectForm.handleSubmit(handleCreateProject)}
              className="mb-6 grid gap-3 md:grid-cols-4"
            >
              <div>
                <input
                  type="text"
                  placeholder="Project name (e.g. Kanke Duplex)"
                  {...projectForm.register("name")}
                  className="w-full rounded-lg border border-bw-input-border bg-bw-input px-3.5 py-2.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
                />
                {projectForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-bw-danger">
                    {projectForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <input
                type="text"
                placeholder="Location (optional)"
                {...projectForm.register("location")}
                className="rounded-lg border border-bw-input-border bg-bw-input px-3.5 py-2.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              <Controller
                control={projectForm.control}
                name="constructionType"
                render={({ field }) => (
                  <Select
                    id="dash-project-type"
                    value={field.value}
                    onChange={(v) => field.onChange(v as ConstructionType)}
                    options={CONSTRUCTION_TYPES.map((t) => ({
                      value: t,
                      label: t,
                    }))}
                  />
                )}
              />
              <button
                type="submit"
                disabled={createProjectMutation.isPending}
                className="cursor-pointer rounded-lg border border-transparent bg-[#181715] px-4 py-2.5 text-sm font-medium text-[#faf9f5] hover:bg-[#252320] disabled:opacity-60 dark:border-[#383530] dark:bg-[#24221f] dark:hover:bg-[#2f2b27]"
              >
                {createProjectMutation.isPending
                  ? "Adding..."
                  : "Create Project"}
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedProjectId("")}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selectedProjectId === ""
                    ? "bg-[#cc5b2b] text-white"
                    : "border border-bw-border bg-bw-soft text-bw-body hover:bg-bw-card"
                }`}
              >
                All Estimates
              </button>
              {projects.map((p) => (
                <div
                  key={p._id}
                  className={`flex items-center gap-1 rounded-full border px-3.5 py-1 text-xs ${
                    selectedProjectId === p._id
                      ? "border-[#cc5b2b] bg-bw-accent-soft text-bw-accent"
                      : "border-bw-border bg-bw-soft text-bw-ink"
                  }`}
                >
                  {editingProjectId === p._id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (editingName.trim().length >= 2) {
                          updateProjectMutation.mutate({
                            id: p._id,
                            name: editingName.trim(),
                          });
                        }
                      }}
                      className="flex items-center gap-1"
                    >
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="w-28 rounded border border-bw-input-border bg-bw-surface px-2 py-0.5 text-xs text-bw-ink"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer text-xs font-semibold text-bw-accent"
                      >
                        Save
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(p._id)}
                        className="cursor-pointer font-semibold"
                      >
                        {p.name}
                      </button>
                      <button
                        type="button"
                        aria-label={`Rename ${p.name}`}
                        onClick={() => {
                          setEditingProjectId(p._id);
                          setEditingName(p.name);
                        }}
                        className="cursor-pointer p-1 text-bw-muted hover:text-bw-ink"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete project ${p.name}`}
                        onClick={() => deleteProjectMutation.mutate(p._id)}
                        className="cursor-pointer p-1 text-bw-muted hover:text-bw-danger"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          <EstimateComparisonChart estimates={estimates} />

          <EstimateCompareCard
            items={estimates.map((e) => ({
              id: e._id,
              label: e.label,
              projectName: getProjectName(e.project),
              result: e.result,
            }))}
          />

          {estimates.length === 0 ? (
            <div className="rounded-2xl border border-bw-border bg-bw-surface p-12 text-center">
              <h2 className="font-display text-3xl font-normal text-bw-ink">
                No Cloud Estimates Yet
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-bw-muted">
                Run an estimate in the calculator and click Save Estimate to
                Cloud to store and compare scenarios here.
              </p>
              <Link
                to="/calculator"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#cc5b2b] px-6 py-3 text-sm font-medium text-white hover:bg-[#b2491d]"
              >
                Go to Calculator
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {estimates.map((item) => {
                const projectName = getProjectName(item.project);
                return (
                  <div
                    key={item._id}
                    className="flex flex-col justify-between rounded-2xl border border-bw-border bg-bw-surface p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {projectName && (
                            <span className="mb-1.5 inline-block rounded-full border border-bw-border bg-bw-accent-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-bw-accent">
                              {projectName}
                            </span>
                          )}
                          <h3 className="text-lg font-semibold text-bw-ink">
                            {item.label}
                          </h3>
                          <p className="font-mono text-[11px] text-bw-muted">
                            Saved{" "}
                            {new Date(item.createdAt).toLocaleString("en-IN")} ·{" "}
                            {item.rateVersion}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Delete ${item.label}`}
                          onClick={() => deleteEstimateMutation.mutate(item._id)}
                          className="cursor-pointer rounded-lg p-1.5 text-bw-subtle hover:bg-bw-accent-soft hover:text-bw-danger"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="mt-4 font-mono text-3xl font-semibold tabular-nums text-bw-success">
                        ₹ {item.result.totalCost.toLocaleString("en-IN")}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs text-bw-muted">
                        <div>Built-up: {item.result.totalArea} sq.ft</div>
                        <div>Location: {item.result.locationTier}</div>
                        <div>Duration: {item.result.duration}</div>
                        <div>
                          Rate: ₹{" "}
                          {item.result.effectiveRatePerSqft.toLocaleString(
                            "en-IN"
                          )}
                          /sq.ft
                        </div>
                      </div>
                    </div>

                    <Link
                      to={buildCalculatorUrl({
                        area: item.result.area,
                        type: item.result.type,
                        quality: item.result.quality,
                        locationTier: item.result.locationTier,
                        floors: item.result.floors,
                        includeContingency: item.result.includeContingency,
                        customRatePerSqft: item.result.customRatePerSqft,
                      })}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-bw-accent hover:gap-3"
                    >
                      Open in Calculator
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const avgCost =
    localSaved.length > 0
      ? Math.round(
          localSaved.reduce((sum, item) => sum + item.result.totalCost, 0) /
            localSaved.length
        )
      : 0;

  const totalBuiltUp = localSaved.reduce(
    (sum, item) => sum + item.result.totalArea,
    0
  );

  return (
    <div className="min-h-screen bg-bw-canvas px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#2e2c29] bg-[#181715] p-6 text-[#faf9f5]">
          <div>
            <h2 className="font-display text-2xl font-normal">
              Sync Projects &amp; Estimates in the Cloud
            </h2>
            <p className="mt-1 text-sm text-[#a09d96]">
              Sign in or create an account to organize projects and save
              server-verified estimates to MongoDB.
            </p>
          </div>
          <Link
            to="/login"
            className="rounded-lg bg-[#cc5b2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2491d]"
          >
            Sign In / Register
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-bw-border pb-6">
          <div>
            <h1 className="font-display text-4xl font-normal text-bw-ink">
              Saved Estimates Dashboard
            </h1>
            <p className="mt-1 text-sm text-bw-muted">
              Showing local browser estimates while signed out.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {localSaved.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearEstimateHistory();
                  setLocalSaved([]);
                }}
                className="cursor-pointer rounded-lg border border-bw-input-border bg-bw-surface px-4 py-2.5 text-sm font-medium text-bw-ink hover:bg-bw-soft"
              >
                Clear All
              </button>
            )}
            <Link
              to="/calculator"
              className="rounded-lg bg-[#cc5b2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2491d]"
            >
              New Estimate
            </Link>
          </div>
        </div>

        <div className="grid divide-y divide-bw-border overflow-hidden rounded-2xl border border-bw-border bg-bw-surface md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-6">
            <div className="font-mono text-xs uppercase text-bw-muted">
              Saved Estimates
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
              {localSaved.length}
            </div>
          </div>
          <div className="p-6">
            <div className="font-mono text-xs uppercase text-bw-muted">
              Average Cost
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
              ₹ {avgCost.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="p-6">
            <div className="font-mono text-xs uppercase text-bw-muted">
              Total Built-up Area
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-bw-ink">
              {totalBuiltUp.toLocaleString("en-IN")} sq.ft
            </div>
          </div>
        </div>

        {localSaved.length >= 2 && (
          <EstimateCompareCard
            items={localSaved.map((item) => ({
              id: item.id,
              label: item.label,
              result: item.result,
            }))}
          />
        )}

        {localSaved.length === 0 ? (
          <div className="rounded-2xl border border-bw-border bg-bw-surface p-12 text-center">
            <h2 className="font-display text-3xl font-normal text-bw-ink">
              No Saved Estimates Yet
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-bw-muted">
              Calculate a project estimate and click Save Estimate to track and
              compare scenarios here.
            </p>
            <Link
              to="/calculator"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#cc5b2b] px-6 py-3 text-sm font-medium text-white hover:bg-[#b2491d]"
            >
              Go to Calculator
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {localSaved.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-bw-border bg-bw-surface p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold text-bw-ink">
                        {item.label}
                      </h2>
                      <p className="font-mono text-[11px] text-bw-muted">
                        Saved{" "}
                        {new Date(item.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${item.label}`}
                      onClick={() =>
                        setLocalSaved(deleteEstimateFromHistory(item.id))
                      }
                      className="cursor-pointer rounded-lg p-1.5 text-bw-subtle hover:bg-bw-accent-soft hover:text-bw-danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-4 font-mono text-3xl font-semibold tabular-nums text-bw-success">
                    ₹ {item.result.totalCost.toLocaleString("en-IN")}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs text-bw-muted">
                    <div>Built-up: {item.result.totalArea} sq.ft</div>
                    <div>Location: {item.result.locationTier}</div>
                    <div>Duration: {item.result.duration}</div>
                    <div>
                      Rate: ₹{" "}
                      {item.result.effectiveRatePerSqft.toLocaleString("en-IN")}
                      /sq.ft
                    </div>
                  </div>
                </div>

                <Link
                  to={buildCalculatorUrl({
                    area: item.result.area,
                    type: item.result.type,
                    quality: item.result.quality,
                    locationTier: item.result.locationTier,
                    floors: item.result.floors,
                    includeContingency: item.result.includeContingency,
                    customRatePerSqft: item.result.customRatePerSqft,
                  })}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-bw-accent hover:gap-3"
                >
                  Open in Calculator
                  <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
