import { cookies } from "next/headers";

const ADMIN_COOKIE = "quiz_admin_session";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "friends-quiz-admin";
}

export function getAdminSessionToken(): string {
  return process.env.ADMIN_SESSION_TOKEN ?? "mock-admin-session-token-replace-me";
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  return token === getAdminSessionToken();
}

export { ADMIN_COOKIE };
