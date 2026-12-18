import type { RequestStatus } from "../types";

const transitions: Record<RequestStatus, readonly RequestStatus[]> = {
  Draft: ["Submitted", "Cancelled"],
  Submitted: ["Approved", "Rejected", "Cancelled"],
  Approved: [],
  Rejected: [],
  Cancelled: [],
};

export function isValidTransition(
  currentStatus: RequestStatus,
  newStatus: RequestStatus,
): boolean {
  return transitions[currentStatus].includes(newStatus);
}

export function getTransitionError(
  currentStatus: RequestStatus,
  newStatus: RequestStatus,
): string {
  if (newStatus === "Draft") {
    return "A request cannot return to Draft.";
  }

  if (newStatus === "Submitted") {
    return "Only a draft request can be submitted.";
  }

  if (newStatus === "Approved" || newStatus === "Rejected") {
    return "Only a submitted request can be approved or rejected.";
  }

  if (currentStatus === "Approved") {
    return "Approved requests cannot be changed.";
  }

  return `${currentStatus} requests cannot be changed.`;
}
