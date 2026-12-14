const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/v1";

export class ApiClientError extends Error {
  constructor(
    public status: number,
    public body: unknown,
    path: string,
  ) {
    super(`API ${status}: ${path}`);
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    throw new ApiClientError(res.status, body, path);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export type StudioBootstrap = {
  project: {
    id: string;
    name: string;
    kind: string;
    briefText: string | null;
    designSkillId: string;
    siteLocale: string;
  };
  membership: { role: string };
  currentTask: {
    id?: string;
    status: string;
    kind?: string;
    errorCode?: string | null;
  };
  preview: {
    status: string;
    revisionId: string | null;
    previewUrl: string | null;
  };
  live: {
    status: string;
    revisionId: string | null;
    publicUrl: string | null;
    hasUnpublishedChanges: boolean;
  };
  capabilities: {
    killGenerate?: boolean;
    killPublish?: boolean;
    canEdit?: boolean;
    canPublish?: boolean;
  };
};

export const api = {
  startMagicLink: (email: string) =>
    apiFetch<{ ok: true; stubUrl?: string }>("/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  consumeMagicLink: (token: string) =>
    apiFetch<{ me: { userId: string; email: string } }>(
      "/auth/magic-link/consume",
      {
        method: "POST",
        body: JSON.stringify({ token }),
      },
    ),
  logout: () =>
    apiFetch<void>("/auth/logout", { method: "POST" }),
  me: () => apiFetch<{ userId: string; email: string }>("/me"),
  projectsList: () =>
    apiFetch<{
      items: Array<{
        id: string;
        name: string;
        updatedAt: string;
        previewReady: boolean;
        liveStatus: string;
        designSkillId?: string;
        siteLocale?: string;
      }>;
    }>("/workspaces/current/projects"),
  projectCreate: (
    brief: string,
    opts?: { designSkillId?: string; siteLocale?: string },
  ) =>
    apiFetch<{ projectId: string }>("/workspaces/current/projects", {
      method: "POST",
      body: JSON.stringify({
        brief,
        designSkillId: opts?.designSkillId,
        siteLocale: opts?.siteLocale,
      }),
    }),
  projectUpdate: (
    projectId: string,
    body: { name?: string; designSkillId?: string; siteLocale?: string },
  ) =>
    apiFetch<{
      project: {
        id: string;
        name: string;
        kind: string;
        briefText: string | null;
        designSkillId: string;
        siteLocale: string;
      };
    }>(`/projects/${projectId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  studioBootstrap: (projectId: string) =>
    apiFetch<StudioBootstrap>(`/projects/${projectId}/studio`),
  messagesList: (projectId: string) =>
    apiFetch<{ items: Array<{ id: string; role: string; body: string }> }>(
      `/projects/${projectId}/messages`,
    ),
  generateStart: (projectId: string, brief: string, clientRequestId: string) =>
    apiFetch<{ taskId: string }>(`/projects/${projectId}/generate`, {
      method: "POST",
      body: JSON.stringify({ brief, clientRequestId }),
    }),
  iterateStart: (
    projectId: string,
    message: string,
    clientRequestId: string,
  ) =>
    apiFetch<{ taskId: string }>(`/projects/${projectId}/iterate`, {
      method: "POST",
      body: JSON.stringify({ message, clientRequestId }),
    }),
  taskStop: (projectId: string) =>
    apiFetch<{ task: { status: string } }>(
      `/projects/${projectId}/tasks/current/stop`,
      { method: "POST" },
    ),
  taskGet: (projectId: string) =>
    apiFetch<{ task: { id?: string; status: string } }>(
      `/projects/${projectId}/tasks/current`,
    ),
  publishStart: (
    projectId: string,
    intent: "publish" | "update" | "unpublish",
    idempotencyKey: string,
  ) =>
    apiFetch<{ jobId: string }>(`/projects/${projectId}/publish`, {
      method: "POST",
      body: JSON.stringify({ intent, idempotencyKey }),
    }),
  publishJobGet: (projectId: string, jobId: string) =>
    apiFetch<{
      status: string;
      error?: string | null;
      live?: StudioBootstrap["live"];
    }>(`/projects/${projectId}/publish-jobs/${jobId}`),
};

export function taskEventsUrl(projectId: string, taskId: string) {
  return `${API_BASE}/projects/${projectId}/tasks/${taskId}/events`;
}
