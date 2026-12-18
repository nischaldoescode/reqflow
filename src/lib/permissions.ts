import type { RequestStatus, UserRole } from "../types";

export type RequestAction = "SUBMIT" | "APPROVE" | "REJECT" | "CANCEL";

const actionForStatus: Partial<Record<RequestStatus, RequestAction>> = {
  Submitted: "SUBMIT",
  Approved: "APPROVE",
  Rejected: "REJECT",
  Cancelled: "CANCEL",
};

const roleForAction: Record<RequestAction, UserRole> = {
  SUBMIT: "Creator",
  APPROVE: "Reviewer",
  REJECT: "Reviewer",
  CANCEL: "Creator",
};

const messageForAction: Record<RequestAction, string> = {
  SUBMIT: "Only creators can submit requests.",
  APPROVE: "Only reviewers can approve requests.",
  REJECT: "Only reviewers can reject requests.",
  CANCEL: "Only creators can cancel requests.",
};

export function actionForTargetStatus(
  status: RequestStatus,
): RequestAction | undefined {
  return actionForStatus[status];
}

export function canPerformAction(role: UserRole, action: RequestAction): boolean {
  return roleForAction[action] === role;
}

export function getPermissionError(action: RequestAction): string {
  return messageForAction[action];
}
