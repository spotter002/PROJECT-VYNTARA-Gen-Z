import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

export async function GET(request: Request) {
  if (env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { searchParams, origin } = new URL(request.url);
  const reference = searchParams.get("reference");
  if (!reference) return NextResponse.redirect(`${origin}/checkout`);

  const payment = await prisma.payment.findFirst({
    where: { reference, provider: "CARD" },
  });

  if (payment) {
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS", rawCallback: { simulated: true } },
      }),
      prisma.order.update({ where: { id: payment.orderId }, data: { status: "PAID" } }),
    ]);
  }

  return NextResponse.redirect(
    `${origin}/checkout/success?order=${encodeURIComponent(reference)}`
  );
}
