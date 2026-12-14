import { describe, expect, it } from "vitest";
import {
  normalizePhone,
  parseCallback,
  resolvePaymentOutcome,
} from "@/lib/mpesa";

const success = {
  Body: {
    stkCallback: {
      MerchantRequestID: "MR-1",
      CheckoutRequestID: "CO-1",
      ResultCode: 0,
      ResultDesc: "The service request is processed successfully.",
      CallbackMetadata: {
        Item: [
          { Name: "Amount", Value: 3350 },
          { Name: "MpesaReceiptNumber", Value: "QK12ABC34" },
          { Name: "PhoneNumber", Value: 254712345678 },
        ],
      },
    },
  },
};

describe("M-Pesa callback", () => {
  it("parses success metadata", () => {
    const parsed = parseCallback(success);
    expect(parsed.checkoutRequestId).toBe("CO-1");
    expect(parsed.resultCode).toBe(0);
    expect(parsed.receipt).toBe("QK12ABC34");
    expect(parsed.amount).toBe(3350);
  });

  it("marks a matching success as SUCCESS", () => {
    const outcome = resolvePaymentOutcome(
      { status: "PENDING", amount: 3350 },
      parseCallback(success)
    );
    expect(outcome.status).toBe("SUCCESS");
  });

  it("is idempotent for already-processed payments", () => {
    const outcome = resolvePaymentOutcome(
      { status: "SUCCESS", amount: 3350 },
      parseCallback(success)
    );
    expect(outcome.status).toBe("IGNORED");
  });

  it("fails on amount tampering", () => {
    const parsed = { ...parseCallback(success), amount: 10 };
    const outcome = resolvePaymentOutcome(
      { status: "PENDING", amount: 3350 },
      parsed
    );
    expect(outcome.status).toBe("FAILED");
    expect(outcome.reason).toMatch(/mismatch/i);
  });

  it("maps cancelled prompts to CANCELLED", () => {
    const cancelled = {
      Body: {
        stkCallback: {
          MerchantRequestID: "MR-2",
          CheckoutRequestID: "CO-2",
          ResultCode: 1032,
          ResultDesc: "Request cancelled by user",
        },
      },
    };
    const outcome = resolvePaymentOutcome(
      { status: "PENDING", amount: 500 },
      parseCallback(cancelled)
    );
    expect(outcome.status).toBe("CANCELLED");
  });

  it("rejects malformed payloads", () => {
    expect(() => parseCallback({ Body: {} })).toThrow(/callback/i);
  });

  it("normalizes Kenyan phone formats", () => {
    expect(normalizePhone("0712 345 678")).toBe("254712345678");
    expect(normalizePhone("+254712345678")).toBe("254712345678");
    expect(normalizePhone("712345678")).toBe("254712345678");
    expect(() => normalizePhone("123")).toThrow(/phone/i);
  });
});
