/** Deep Agent checkpointer is scoped to a single taskId — not product truth. */
export function checkpointerKey(taskId: string): string {
  return `task:${taskId}`;
}
