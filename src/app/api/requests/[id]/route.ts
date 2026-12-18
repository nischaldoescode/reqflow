import type { NextRequest } from "next/server";
import { errorResponse, successResponse } from "../../../../lib/api-response";
import { getRequestUser } from "../../../../lib/api-user";
import { validateRequestTransition } from "../../../../lib/authorization";
import { getRequestById, setRequestStatus } from "../../../../lib/store";
import { updateRequestStatusSchema } from "../../../../lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const user = getRequestUser(request);
  if (!user) {
    return errorResponse(401, "unauthorized", "Choose a valid demo account to continue.");
  }

  const { id } = await params;
  const existingRequest = getRequestById(id);
  if (!existingRequest) {
    return errorResponse(404, "not_found", "That request could not be found.");
  }

  if (user.role === "Creator" && existingRequest.createdBy !== user.id) {
    return errorResponse(403, "forbidden", "You can only view requests you created.");
  }

  return successResponse(existingRequest);
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = getRequestUser(request);
  if (!user) {
    return errorResponse(401, "unauthorized", "Choose a valid demo account to continue.");
  }

  const { id } = await params;
  const existingRequest = getRequestById(id);
  if (!existingRequest) {
    return errorResponse(404, "not_found", "That request could not be found.");
  }

  if (user.role === "Creator" && existingRequest.createdBy !== user.id) {
    return errorResponse(403, "forbidden", "You can only change requests you created.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid_json", "Send a valid JSON request body.");
  }

  const result = updateRequestStatusSchema.safeParse(body);
  if (!result.success) {
    return errorResponse(
      400,
      "validation_error",
      "Choose a valid request status.",
      result.error.flatten(),
    );
  }

  const decision = validateRequestTransition(
    user.role,
    existingRequest.status,
    result.data.status,
  );

  if (!decision.allowed) {
    const status = decision.code === "forbidden" ? 403 : 409;
    return errorResponse(status, decision.code, decision.message);
  }

  return successResponse(setRequestStatus(existingRequest, result.data.status));
}
