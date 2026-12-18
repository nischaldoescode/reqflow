import { NextResponse } from "next/server";

interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  const error: ApiError = { code, message };
  if (details !== undefined) error.details = details;

  return NextResponse.json({ success: false, error }, { status });
}
