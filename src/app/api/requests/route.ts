import type { NextRequest } from "next/server";
import { errorResponse, successResponse } from "../../../lib/api-response";
import { getRequestUser } from "../../../lib/api-user";
import { addRequest, getAllRequests } from "../../../lib/store";
import { createRequestSchema } from "../../../lib/validation";
import type { RequestRecord } from "../../../types";

export async function GET(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) {
    return errorResponse(401, "unauthorized", "Choose a valid demo account to continue.");
  }

  const visibleRequests = getAllRequests().filter(
    (item) => user.role === "Reviewer" || item.createdBy === user.id,
  );

  return successResponse(visibleRequests);
}

export async function POST(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) {
    return errorResponse(401, "unauthorized", "Choose a valid demo account to continue.");
  }

  if (user.role !== "Creator") {
    return errorResponse(403, "forbidden", "Only creators can create requests.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid_json", "Send a valid JSON request body.");
  }

  const result = createRequestSchema.safeParse(body);
  if (!result.success) {
    return errorResponse(
      400,
      "validation_error",
      "Check the highlighted fields and try again.",
      result.error.flatten(),
    );
  }

  const now = new Date().toISOString();
  const newRequest: RequestRecord = {
    id: crypto.randomUUID(),
    title: result.data.title,
    description: result.data.description,
    status: "Draft",
    createdBy: user.id,
    createdAt: now,
    updatedAt: now,
  };

  addRequest(newRequest);
  return successResponse(newRequest, 201);
}
