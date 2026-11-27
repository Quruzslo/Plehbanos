import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import Pagination from "@/components/Pagination";
import OrdersComp from "./OrdersComp";

const PAGE_SIZE = 20;

async function getOrders(page: number) {
  const [rows, [{ total }], [{ newCount }]] = await Promise.all([
    db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt), desc(orders.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(orders),
    db
      .select({ newCount: count() })
      .from(orders)
      .where(eq(orders.status, "uj")),
  ]);

  // csak az aktuális oldal rendeléseinek tételei
  const items = rows.length
    ? await db
        .select()
        .from(orderItems)
        .where(
          inArray(
            orderItems.orderId,
            rows.map((r) => r.id),
          ),
        )
    : [];

  return {
    orders: rows.map((order) => ({
      ...order,
      items: items.filter((item) => item.orderId === order.id),
    })),
    total,
    newCount,
  };
}

async function OrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await connection();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const { orders, total, newCount } = await getOrders(page);

  if (total === 0) return <p>Nincs még rendelés.</p>;

  const pages = Math.ceil(total / PAGE_SIZE);
  if (page > pages) redirect(`?page=${pages}`);

  return (
    <div className="w-full rounded-md shadow-md">
      <OrdersComp orders={orders} total={total} newCount={newCount} />
      <Pagination page={page} pages={pages} />
    </div>
  );
}

export default function Orders({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<p>Rendelések betöltése...</p>}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
