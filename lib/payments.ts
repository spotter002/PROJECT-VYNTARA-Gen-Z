import { stkPush } from "@/lib/mpesa";
import { initializePaystack } from "@/lib/paystack";
import type { PaymentProvider } from "@prisma/client";

export type PaymentStartInput = {
  provider: PaymentProvider;
  orderNumber: string;
  amount: number;
  email: string;
  phone: string;
  callbackUrl: string;
};

export type PaymentStartResult = {
  provider: PaymentProvider;
  reference: string;
  checkoutRequestId?: string;
  redirectUrl?: string;
  simulated: boolean;
  message: string;
};

/**
 * Thin abstraction so a new provider (e.g. Flutterwave) can be added without
 * touching checkout route logic.
 */
export async function startPayment(
  input: PaymentStartInput
): Promise<PaymentStartResult> {
  if (input.provider === "MPESA") {
    const result = await stkPush({
      phone: input.phone,
      amount: input.amount,
      accountReference: input.orderNumber,
      description: `Vyntara order ${input.orderNumber}`,
    });
    return {
      provider: "MPESA",
      reference: input.orderNumber,
      checkoutRequestId: result.checkoutRequestId,
      simulated: result.simulated,
      message: result.simulated
        ? "Simulated M-Pesa request (development)"
        : "Check your phone to approve the M-Pesa prompt",
    };
  }

  const result = await initializePaystack({
    email: input.email,
    amountKes: input.amount,
    reference: input.orderNumber,
    callbackUrl: input.callbackUrl,
    metadata: { orderNumber: input.orderNumber },
  });
  return {
    provider: "CARD",
    reference: result.reference,
    redirectUrl: result.authorizationUrl,
    simulated: result.simulated,
    message: result.simulated
      ? "Simulated card payment (development)"
      : "Redirecting to secure card checkout",
  };
}
