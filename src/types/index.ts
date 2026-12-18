
export type RequestStatus =
  | "Draft"
  | "Submitted"
  | "Approved"
  | "Rejected"
  | "Cancelled";

export type UserRole = "Creator" | "Reviewer";

export interface User {
  id: string;
  role: UserRole;
  label: string;
}

export interface RequestRecord {
  id: string;
  title: string;
  description: string;
  status: RequestStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
