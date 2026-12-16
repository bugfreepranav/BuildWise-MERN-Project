import { useState } from "react";
import { useForm } from "react-hook-form";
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
import { useAuth } from "../context/AuthContext";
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
        backgroundColor: "#f97316",
        borderRadius: 8,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    plugins: { legend: { display: false } },
    scales: {
      y: {
        ticks: {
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
    <div className="rounded-3xl bg-white p-6 shadow">
      <h2 className="mb-4 text-xl font-bold text-slate-900">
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
  });

  const deleteEstimateMutation = useMutation({
    mutationFn: estimatesApi.remove,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.info("Estimate deleted.");
    },
  });

  const syncLocalMutation = useMutation({
    mutationFn: async (items: SavedEstimate[]) => {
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
      }
    },
    onSuccess: () => {
      clearEstimateHistory();
      setLocalSaved([]);
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.success("Local browser estimates synced to cloud.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to sync local drafts."
      );
    },
  });

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-100 text-slate-600">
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
      <div className="min-h-screen bg-slate-100 px-6 py-12">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">
                {user.name}&apos;s Workspace
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Cloud-synced construction projects and server-verified BOQ
                estimates ({user.email}).
              </p>
            </div>
            <Link
              to="/calculator"
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              New Estimate
            </Link>
          </div>

          {localSaved.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-5">
              <div className="text-sm text-orange-950">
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
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
              >
                <CloudUpload size={16} />
                {syncLocalMutation.isPending
                  ? "Syncing..."
                  : "Sync Local Drafts to Cloud"}
              </button>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 shadow">
              <div className="text-sm text-slate-500">Projects</div>
              <div className="mt-1 text-3xl font-bold text-slate-900">
                {projects.length}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow">
              <div className="text-sm text-slate-500">Saved Estimates</div>
              <div className="mt-1 text-3xl font-bold text-slate-900">
                {estimates.length}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow">
              <div className="text-sm text-slate-500">Average Cost</div>
              <div className="mt-1 text-3xl font-bold text-slate-900">
                ₹ {avgCost.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow">
              <div className="text-sm text-slate-500">Total Built-up Area</div>
              <div className="mt-1 text-3xl font-bold text-slate-900">
                {totalBuiltUp.toLocaleString("en-IN")} sq.ft
              </div>
            </div>
          </div>

          {/* Projects Section */}
          <div className="rounded-3xl bg-white p-6 shadow">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900">
              <FolderPlus size={20} className="text-orange-500" />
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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                />
                {projectForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {projectForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <input
                type="text"
                placeholder="Location (optional)"
                {...projectForm.register("location")}
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
              <select
                {...projectForm.register("constructionType")}
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              >
                {CONSTRUCTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={createProjectMutation.isPending}
                className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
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
                className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  selectedProjectId === ""
                    ? "bg-orange-500 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Estimates
              </button>
              {projects.map((p) => (
                <div
                  key={p._id}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-sm ${
                    selectedProjectId === p._id
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-slate-200 bg-slate-50 text-slate-700"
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
                        className="w-28 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer text-xs font-semibold text-orange-600"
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
                        className="cursor-pointer p-1 text-slate-400 hover:text-slate-700"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete project ${p.name}`}
                        onClick={() => deleteProjectMutation.mutate(p._id)}
                        className="cursor-pointer p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          <EstimateComparisonChart estimates={estimates} />

          {estimates.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center shadow">
              <h2 className="text-2xl font-bold text-slate-900">
                No Cloud Estimates Yet
              </h2>
              <p className="mx-auto mt-3 max-w-md text-slate-600">
                Run an estimate in the calculator and click Save Estimate to
                Cloud to store and compare scenarios here.
              </p>
              <Link
                to="/calculator"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
              >
                Go to Calculator
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {estimates.map((item) => {
                const projectName = getProjectName(item.project);
                return (
                  <div
                    key={item._id}
                    className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {projectName && (
                            <span className="mb-1 inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                              {projectName}
                            </span>
                          )}
                          <h3 className="text-lg font-bold text-slate-900">
                            {item.label}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Saved{" "}
                            {new Date(item.createdAt).toLocaleString("en-IN")} ·{" "}
                            {item.rateVersion}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Delete ${item.label}`}
                          onClick={() => deleteEstimateMutation.mutate(item._id)}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="mt-4 text-3xl font-extrabold text-green-600">
                        ₹ {item.result.totalCost.toLocaleString("en-IN")}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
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
                      className="mt-5 inline-flex items-center gap-2 font-semibold text-orange-600 hover:gap-3"
                    >
                      Open in Calculator
                      <ArrowRight size={16} />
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

  // Unauthenticated / Guest Browser History Fallback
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
    <div className="min-h-screen bg-slate-100 px-6 py-14">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow">
          <div>
            <h2 className="text-xl font-bold">
              Sync Projects &amp; Estimates in the Cloud
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Sign in or create an account to organize projects and save
              server-verified estimates to MongoDB.
            </p>
          </div>
          <Link
            to="/login"
            className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Sign In / Register
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Saved Estimates Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600">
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
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Clear All
              </button>
            )}
            <Link
              to="/calculator"
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              New Estimate
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow">
            <div className="text-sm text-slate-500">Saved Estimates</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">
              {localSaved.length}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow">
            <div className="text-sm text-slate-500">Average Cost</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">
              ₹ {avgCost.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow">
            <div className="text-sm text-slate-500">Total Built-up Area</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">
              {totalBuiltUp.toLocaleString("en-IN")} sq.ft
            </div>
          </div>
        </div>

        {localSaved.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow">
            <h2 className="text-2xl font-bold text-slate-900">
              No Saved Estimates Yet
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-600">
              Calculate a project estimate and click Save Estimate to track and
              compare scenarios here.
            </p>
            <Link
              to="/calculator"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Go to Calculator
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {localSaved.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {item.label}
                      </h2>
                      <p className="text-xs text-slate-500">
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
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-4 text-3xl font-extrabold text-green-600">
                    ₹ {item.result.totalCost.toLocaleString("en-IN")}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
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
                  className="mt-5 inline-flex items-center gap-2 font-semibold text-orange-600 hover:gap-3"
                >
                  Open in Calculator
                  <ArrowRight size={16} />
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
