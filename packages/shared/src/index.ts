/** Shared wire types / error codes — no secrets, no SQL. */

export { newId } from "./id";

export type ApiErrorCode =
  | "CLARIFY_REQUIRED"
  | "INVALID_KIND"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "KILL_GENERATE"
  | "KILL_PUBLISH"
  | "POLICY_DENIED"
  | "NOT_FOUND"
  | "TASK_BUSY"
  | "NO_PREVIEW"
  | "LIVE_ALREADY_CURRENT"
  | "RATE_LIMITED";

export type TaskStatus =
  | "idle"
  | "running"
  | "stopping"
  | "succeeded"
  | "failed"
  | "rejected";

export type PreviewStatus = "none" | "ready" | "failed";

export type LiveStatus = "never" | "public" | "unpublished";

export type MembershipRole = "owner" | "editor" | "viewer";

export type PublishIntent = "publish" | "update" | "unpublish";

export type ModelProvider = "deepseek" | "gemini";

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode | string;
    message: string;
    retryable: boolean;
  };
}
