import type { Metadata } from "next";
import { ProsePage, ProseSection } from "@/components/layout/ProsePage";

export const metadata: Metadata = {
  title: "Returns",
  description: "How to return or exchange a ZetaAxis order.",
};

export default function ReturnsPage() {
  return (
    <ProsePage
      breadcrumb="Returns"
      eyebrow="Customer care"
      title="Returns & exchanges"
      description="If something is not right, we will help fix it."
    >
      <ProseSection title="14-day returns">
        <p>
          Ready-made items can be returned within 14 days of delivery if they are unused, unwashed
          and in their original packaging with tags attached.
        </p>
        <p>
          Custom and personalised products are made to order and cannot be returned unless they are
          faulty or not as approved.
        </p>
      </ProseSection>
      <ProseSection title="Faulty or incorrect items">
        <p>
          Contact us within 48 hours of delivery with your order ID and photos of the issue. We will
          arrange a replacement or refund, including any return shipping cost.
        </p>
      </ProseSection>
      <ProseSection title="How to start a return">
        <p>
          Message us on WhatsApp or email with your order ID. We will confirm eligibility and share
          the return address. Refunds are issued to the original payment method — for cash on
          delivery, we arrange a bank transfer or store credit.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
