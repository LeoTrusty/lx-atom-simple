export const ATOMS_QUEUE = 'atoms-jobs';

export const JOB_BUILD = 'build';
export const JOB_PUBLISH = 'publish';

export type BuildJobPayload = {
  taskId: string;
  projectId: string;
  kind: string;
};

export type PublishJobPayload = {
  publishJobId: string;
  projectId: string;
};

export function buildJobId(taskId: string) {
  // BullMQ custom jobId cannot contain ':'
  return `build-${taskId}`;
}

export function publishJobId(id: string) {
  return `publish-${id}`;
}

export function taskStreamKey(taskId: string) {
  return `atoms:task:${taskId}`;
}
