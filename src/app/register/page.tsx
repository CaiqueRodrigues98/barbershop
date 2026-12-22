import { DemoPreview } from "@/components/demo-preview";

export default async function RegisterPage() {
  if (process.env.VERCEL === "1") {
    return <DemoPreview mode="register" />;
  }

  const { AuthForm } = await import("@/components/auth-form");
  return <AuthForm mode="register" />;
}
