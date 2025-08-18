"use client";

import {
  SignedIn,
  SignedOut,
  UserButton,
  SignInButton,
  SignUpButton,
} from "@clerk/nextjs";

export default function AuthBar() {
  return (
    <div className="flex items-center gap-2">
      <SignedOut>
        <SignInButton mode="modal">
          <button className="px-3 py-1.5 rounded border">Sign in</button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button className="px-3 py-1.5 rounded border">Sign up</button>
        </SignUpButton>
      </SignedOut>

      <SignedIn>
        {/* Avatar opens account menu with Sign out */}
        <UserButton />
      </SignedIn>
    </div>
  );
}
