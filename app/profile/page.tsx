import { StubPage } from "@/app/ui/stub-page";

export const metadata = {
  title: "Profile · Zeta Axis",
  description: "Manage your Zeta Axis account.",
};

export default function ProfilePage() {
  return (
    <StubPage
      eyebrow="Profile"
      title="Your account."
      description="Orders, addresses, payment methods and preferences will be managed from this page once authentication is connected."
    />
  );
}
