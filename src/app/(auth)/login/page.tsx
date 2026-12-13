import type { Metadata } from "next";
import { DEMO_MODE } from "@/lib/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  // Show "Try the demo" only when the demo login is fully set up on the server.
  const demoReady = DEMO_MODE && Boolean(process.env.DEMO_OWNER_EMAIL && process.env.DEMO_OWNER_PASSWORD);
  return <LoginForm demoMode={demoReady} />;
}
