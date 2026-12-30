import type { Metadata } from "next";
import { AuthShell } from "@/app/_components/AuthShell";
import { RequestAccountForm } from "@/components/auth/RequestAccountForm";

export const metadata: Metadata = {
  title: "Request an account — ZetaAxis",
  description: "Request a role-based ZetaAxis dashboard account for SuperAdmin review.",
};

export default function RequestAccountPage() {
  return (
    <AuthShell
      eyebrow="Account access"
      title="Request the right access for your role."
      description="Tell us who you are and how you work with ZetaAxis. Every request is reviewed by the SuperAdmin before an account is created."
      highlights={[
        "Choose the role that matches your work.",
        "SuperAdmin reviews each request and creates accounts securely.",
        "Approved accounts receive a one-time temporary password and must change it at first sign-in.",
      ]}
    >
      <div className="w-full">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Join the platform
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground">
          Request an account
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          All fields marked with <span className="text-danger">*</span> are required. Your
          details are sent only to the SuperAdmin review queue.
        </p>
        <div className="mt-7">
          <RequestAccountForm />
        </div>
      </div>
    </AuthShell>
  );
}
