import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure checkout with M-Pesa or card.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="container-x py-8 pb-24 sm:py-12">
      <CheckoutFlow />
    </div>
  );
}
