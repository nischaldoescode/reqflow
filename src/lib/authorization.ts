import type { RequestStatus, UserRole } from "../types";
import {
  actionForTargetStatus,
  canPerformAction,
  getPermissionError,
} from "./permissions";
import { getTransitionError, isValidTransition } from "./workflow";

export type TransitionDecision =
  | { allowed: true }
  | {
      allowed: false;
      code: "forbidden" | "invalid_transition";
      message: string;
    };

export function validateRequestTransition(
  role: UserRole,
  currentStatus: RequestStatus,
  newStatus: RequestStatus,
): TransitionDecision {
  const action = actionForTargetStatus(newStatus);

  if (!action || !canPerformAction(role, action)) {
    const message = action
      ? getPermissionError(action)
      : "That request status cannot be set directly.";

    return { allowed: false, code: "forbidden", message };
  }

  if (!isValidTransition(currentStatus, newStatus)) {
    return {
      allowed: false,
      code: "invalid_transition",
      message: getTransitionError(currentStatus, newStatus),
    };
  }

  return { allowed: true };
}

export function canTransitionRequest(
  role: UserRole,
  currentStatus: RequestStatus,
  newStatus: RequestStatus,
): boolean {
  return validateRequestTransition(role, currentStatus, newStatus).allowed;
}
