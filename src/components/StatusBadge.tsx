import type { RequestStatus } from "../types";

const statusClass: Record<RequestStatus, string> = {
  Draft: "status-draft",
  Submitted: "status-submitted",
  Approved: "status-approved",
  Rejected: "status-rejected",
  Cancelled: "status-cancelled",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`status-badge ${statusClass[status]}`}>{status}</span>;
}
