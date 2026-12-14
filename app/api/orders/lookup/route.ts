import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email")?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  try {
    const orders = await prisma.order.findMany({
      where: {
        OR: [{ guestEmail: email }, { user: { email } }],
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        items: true,
        payments: true,
      },
    });

    return NextResponse.json({
      items: orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: order.total,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          name: item.name,
          qty: item.qty,
          price: item.price,
        })),
        paymentStatus: order.payments[0]?.status ?? null,
      })),
    });
  } catch (error) {
    console.error("[api/orders/lookup]", (error as Error).message);
    return NextResponse.json({ error: "Could not load orders" }, { status: 500 });
  }
}
