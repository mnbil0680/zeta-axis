import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";

export const metadata = {
  title: "Profile · Zeta Axis",
  description: "Manage your Zeta Axis account.",
};

export default function ProfilePage() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-20 sm:py-28"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">Profile</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Your account.</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
        Sign in to manage your profile, update your password, track orders and review service
        requests from your role-based ZetaAxis dashboard. New team accounts can be requested
        for SuperAdmin approval.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/login" className={buttonStyles("primary", "lg")}>
          Sign in
        </Link>
        <Link href="/request-account" className={buttonStyles("secondary", "lg")}>
          Request an account
        </Link>
        <Link href="/dashboard" className={buttonStyles("ghost", "lg")}>
          Open dashboard
        </Link>
      </div>
    </main>
  );
}
