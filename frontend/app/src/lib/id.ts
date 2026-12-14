import { ulid } from "ulid";

export function newClientRequestId() {
  return ulid();
}
