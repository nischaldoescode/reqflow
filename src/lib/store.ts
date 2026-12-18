
import type { RequestRecord, User } from "../types";

export const users: User[] = [
  { id: "creator-1", role: "Creator", label: "Creator 1" },
  { id: "creator-2", role: "Creator", label: "Creator 2" },
  { id: "reviewer-1", role: "Reviewer", label: "Reviewer" },
];

const sampleRequests: RequestRecord[] = [
  {
    id: "request-101",
    title: "Replace the meeting room display",
    description: "The screen in room 2 no longer connects reliably during calls.",
    status: "Submitted",
    createdBy: "creator-2",
    createdAt: "2026-12-16T09:30:00.000Z",
    updatedAt: "2026-12-16T09:30:00.000Z",
  },
  {
    id: "request-102",
    title: "Add a second test device",
    description: "A spare phone would help the team check mobile layouts before release.",
    status: "Draft",
    createdBy: "creator-1",
    createdAt: "2026-12-17T06:15:00.000Z",
    updatedAt: "2026-12-17T06:15:00.000Z",
  },
  {
    id: "request-103",
    title: "Renew the shared design software",
    description: "The current team subscription ends this month.",
    status: "Approved",
    createdBy: "creator-1",
    createdAt: "2026-12-14T11:00:00.000Z",
    updatedAt: "2026-12-15T07:20:00.000Z",
  },
];

interface RequestStore {
  requests: RequestRecord[];
}

declare global {
  // one store keeps the sample list steady during local hot reloads.
  var __reqflowStore: RequestStore | undefined;
}

const store =
  globalThis.__reqflowStore ??
  (globalThis.__reqflowStore = {
    requests: sampleRequests.map((request) => ({ ...request })),
  });

export function getAllRequests(): RequestRecord[] {
  return store.requests;
}

export function getRequestById(identifier: string): RequestRecord | undefined {
  return store.requests.find((request) => request.id === identifier);
}

export function addRequest(request: RequestRecord): RequestRecord {
  store.requests.unshift(request);
  return request;
}

export function setRequestStatus(
  request: RequestRecord,
  status: RequestRecord["status"],
): RequestRecord {
  request.status = status;
  request.updatedAt = new Date().toISOString();
  return request;
}
