import type { Metadata } from "next";
import { ProsePage, ProseSection } from "@/components/layout/ProsePage";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms that apply when you order from ZetaAxis.",
};

export default function TermsPage() {
  return (
    <ProsePage
      breadcrumb="Terms"
      eyebrow="Legal"
      title="Terms of service"
      description="This is the MVP terms summary. It will be reviewed with legal counsel before launch."
    >
      <ProseSection title="Orders">
        <p>
          Orders are requests until confirmed by our team. We may contact you to confirm stock,
          variants, delivery details or a custom brief. Prices are shown in EGP and include tax.
        </p>
      </ProseSection>
      <ProseSection title="Payment">
        <p>
          The MVP supports cash on delivery. No online payment is taken on this site. Custom and bulk
          orders may require a deposit, agreed before production.
        </p>
      </ProseSection>
      <ProseSection title="Custom products">
        <p>
          Custom products are produced to the approved brief. Minor variations in colour or finish
          are normal. We will confirm the design and timeline before starting.
        </p>
      </ProseSection>
      <ProseSection title="Delivery & returns">
        <p>
          Delivery estimates are indicative. Returns are governed by our returns policy. Faulty or
          incorrect items will be replaced or refunded.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
