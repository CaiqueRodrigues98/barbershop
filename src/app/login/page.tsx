import { DemoPreview } from "@/components/demo-preview";

export default async function LoginPage() {
  if (process.env.VERCEL === "1") {
    return <DemoPreview mode="login" />;
  }

  const { AuthForm } = await import("@/components/auth-form");
  return <AuthForm mode="login" />;
}
