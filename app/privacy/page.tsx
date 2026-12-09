import type { Metadata } from "next";
import { ProsePage, ProseSection } from "@/components/layout/ProsePage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How ZetaAxis collects, uses and protects your information.",
};

export default function PrivacyPage() {
  return (
    <ProsePage
      breadcrumb="Privacy"
      eyebrow="Legal"
      title="Privacy policy"
      description="This is the MVP privacy notice. It will be reviewed with legal counsel before launch."
    >
      <ProseSection title="What we collect">
        <p>
          When you place an order or submit a request we collect your name, mobile number, optional
          email, delivery address and order details. We do not collect payment card data — orders are
          cash on delivery.
        </p>
      </ProseSection>
      <ProseSection title="How we use it">
        <p>
          We use your details to confirm, produce, ship and support your order, and to contact you
          about the order. We do not sell your data.
        </p>
      </ProseSection>
      <ProseSection title="Who can see it">
        <p>
          Order details are available to the ZetaAxis team and the courier delivering your order.
          Access is limited to staff who need it to fulfil your order.
        </p>
      </ProseSection>
      <ProseSection title="Your choices">
        <p>
          You can ask us to correct or delete your details by contacting support. Some records may be
          retained where required for accounting or legal reasons.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
