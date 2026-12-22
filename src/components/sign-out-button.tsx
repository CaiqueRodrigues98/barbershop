"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button className="auth-submit" onClick={() => signOut({ callbackUrl: "/" })}>
      Sair
    </button>
  );
}
