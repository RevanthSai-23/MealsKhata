import { toast } from "sonner";
import type { ActionResult } from "@/lib/schemas/auth";

const NOTE = "This is a demo, so there is no sign in or sign out.";

export async function logout() {
  toast(NOTE);
}
export async function login(): Promise<ActionResult> {
  return { ok: false, error: NOTE };
}
export const signup = login;
export const loginDemo = login;
