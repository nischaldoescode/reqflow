import type { NextRequest } from "next/server";
import { users } from "./store";

export function getRequestUser(request: NextRequest) {
  const userId = request.headers.get("x-user-id");
  if (!userId) return undefined;

  return users.find((user) => user.id === userId);
}
