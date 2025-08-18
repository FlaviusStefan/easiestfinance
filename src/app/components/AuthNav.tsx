"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

export default function AuthNav() {
  return (
    <div className="flex items-center gap-2">
      <SignedIn>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>

      <SignedOut>
        <SignInButton mode="modal">
          <button className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50">
            Sign in
          </button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button className="px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800">
            Sign up
          </button>
        </SignUpButton>
      </SignedOut>
    </div>
  );
}
