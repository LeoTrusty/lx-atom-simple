-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "MembershipRole" AS ENUM ('owner', 'editor', 'viewer');
CREATE TYPE "TaskStatus" AS ENUM ('idle', 'running', 'stopping', 'succeeded', 'failed', 'rejected');
CREATE TYPE "TaskKind" AS ENUM ('generate', 'iterate');
CREATE TYPE "PreviewStatus" AS ENUM ('none', 'ready', 'failed');
CREATE TYPE "LiveStatus" AS ENUM ('never', 'public', 'unpublished');
CREATE TYPE "JobType" AS ENUM ('build', 'publish');
CREATE TYPE "JobStatus" AS ENUM ('queued', 'running', 'succeeded', 'failed', 'dead');
CREATE TYPE "PublishIntent" AS ENUM ('publish', 'update', 'unpublish');

CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE TABLE "magic_link_tokens" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "user_email" TEXT NOT NULL,
    "exp" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    CONSTRAINT "magic_link_tokens_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "magic_link_tokens_token_hash_key" ON "magic_link_tokens"("token_hash");

CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "exp" TIMESTAMP(3) NOT NULL,
    "csrf_secret" TEXT NOT NULL,
    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");

CREATE TABLE "workspaces" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "workspaces_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "memberships" (
    "workspace_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" "MembershipRole" NOT NULL,
    CONSTRAINT "memberships_pkey" PRIMARY KEY ("workspace_id","user_id")
);

CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'web',
    "brief_text" TEXT,
    "clarify_count" INTEGER NOT NULL DEFAULT 0,
    "live_slug" TEXT NOT NULL,
    "preview_revision_id" TEXT,
    "live_revision_id" TEXT,
    "live_status" "LiveStatus" NOT NULL DEFAULT 'never',
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "projects_live_slug_key" ON "projects"("live_slug");
CREATE INDEX "projects_workspace_id_updated_at_idx" ON "projects"("workspace_id", "updated_at");

CREATE TABLE "tasks" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "kind" "TaskKind" NOT NULL,
    "status" "TaskStatus" NOT NULL,
    "client_request_id" TEXT NOT NULL,
    "active_slot" TEXT,
    "started_at" TIMESTAMP(3),
    "ended_at" TIMESTAMP(3),
    "error_code" TEXT,
    "agent_run_id" TEXT,
    "brief_or_message" TEXT,
    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "tasks_active_slot_key" ON "tasks"("active_slot");
CREATE UNIQUE INDEX "tasks_project_id_client_request_id_key" ON "tasks"("project_id", "client_request_id");
CREATE INDEX "tasks_project_id_status_idx" ON "tasks"("project_id", "status");

CREATE TABLE "messages" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "messages_project_id_created_at_id_idx" ON "messages"("project_id", "created_at", "id");

CREATE TABLE "revisions" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "blob_prefix" TEXT NOT NULL,
    "page_count" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "revisions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "revisions_project_id_idx" ON "revisions"("project_id");

CREATE TABLE "publish_jobs" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "intent" "PublishIntent" NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL,
    "from_revision" TEXT,
    "error" TEXT,
    CONSTRAINT "publish_jobs_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "publish_jobs_project_id_idempotency_key_key" ON "publish_jobs"("project_id", "idempotency_key");

CREATE TABLE "jobs" (
    "id" TEXT NOT NULL,
    "type" "JobType" NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'queued',
    "run_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locked_until" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "jobs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "jobs_status_run_at_idx" ON "jobs"("status", "run_at");

CREATE TABLE "platform_limits" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "inflight_builds" INTEGER NOT NULL DEFAULT 20,
    "kill_generate" BOOLEAN NOT NULL DEFAULT false,
    "kill_publish" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "platform_limits_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "idempotency_keys" (
    "key" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "response_hash" TEXT NOT NULL,
    "response_body" JSONB NOT NULL,
    "exp" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "idempotency_keys_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "idempotency_keys_user_id_idx" ON "idempotency_keys"("user_id");

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "projects" ADD CONSTRAINT "projects_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "messages" ADD CONSTRAINT "messages_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "revisions" ADD CONSTRAINT "revisions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "publish_jobs" ADD CONSTRAINT "publish_jobs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
