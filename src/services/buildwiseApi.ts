import type {
  BudgetAdvisory,
  ParsedProjectBrief,
} from "../../shared/advisor.js";
import type { ConstructionType } from "../../shared/domain.js";
import type { EstimateInput, EstimateResult } from "../../shared/estimator.js";
import type {
  AdvisorRequestInput,
  ContactFormValues,
  LoginInput,
  RegisterInput,
} from "../../shared/schemas.js";
import { apiFetch } from "./api";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface ProjectRecord {
  _id: string;
  owner: string;
  name: string;
  location: string;
  description: string;
  constructionType: ConstructionType;
  createdAt: string;
  updatedAt: string;
}

export interface EstimateRecord {
  _id: string;
  owner: string;
  project:
    | string
    | { _id: string; name: string; constructionType: ConstructionType }
    | null;
  label: string;
  rateVersion: string;
  input: EstimateInput;
  result: EstimateResult;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  name: string;
  location?: string;
  description?: string;
  constructionType?: ConstructionType;
}

export interface CreateEstimatePayload {
  label?: string;
  projectId?: string;
  input: EstimateInput;
}

export const authApi = {
  me: () => apiFetch<{ user: AuthUser }>("/api/auth/me"),
  register: (body: RegisterInput) =>
    apiFetch<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: LoginInput) =>
    apiFetch<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () =>
    apiFetch<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
    }),
};

export const projectsApi = {
  list: () => apiFetch<{ projects: ProjectRecord[] }>("/api/projects"),
  create: (body: CreateProjectPayload) =>
    apiFetch<{ project: ProjectRecord }>("/api/projects", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (id: string, body: Partial<CreateProjectPayload>) =>
    apiFetch<{ project: ProjectRecord }>(`/api/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/projects/${id}`, {
      method: "DELETE",
    }),
};

export const estimatesApi = {
  list: (projectId?: string) => {
    const query = projectId
      ? `?projectId=${encodeURIComponent(projectId)}`
      : "";
    return apiFetch<{ estimates: EstimateRecord[] }>(`/api/estimates${query}`);
  },
  create: (body: CreateEstimatePayload) =>
    apiFetch<{ estimate: EstimateRecord }>("/api/estimates", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/estimates/${id}`, {
      method: "DELETE",
    }),
};

export const inquiriesApi = {
  submit: (body: ContactFormValues) =>
    apiFetch<{
      inquiry: {
        id: string;
        name: string;
        email: string;
        status: string;
        createdAt: string;
      };
    }>("/api/inquiries", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export interface AdvisorAnalyzeResponse {
  mode: "ai+deterministic" | "deterministic";
  parsedBrief: ParsedProjectBrief | null;
  estimate: EstimateResult;
  advisory: BudgetAdvisory;
  narrative: string | null;
}

export const advisorApi = {
  analyze: (body: AdvisorRequestInput) =>
    apiFetch<AdvisorAnalyzeResponse>("/api/advisor/analyze", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
