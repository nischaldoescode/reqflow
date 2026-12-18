import { successResponse } from "../../../lib/api-response";
import { users } from "../../../lib/store";

export async function GET() {
  return successResponse(users.map(({ id, role, label }) => ({ id, role, label })));
}
