import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { count, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { contactForm } from "@/lib/db/schema";
import Pagination from "@/components/Pagination";
import ContactsComp from "./ContactComp";

const PAGE_SIZE = 20;

async function getContacts(page: number) {
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(contactForm)
      .orderBy(desc(contactForm.createdAt), desc(contactForm.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(contactForm),
  ]);

  return {
    contacts: rows,
    total,
  };
}

async function ContactsContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await connection(); // Build időben itt megáll, nem próbálja elérni az adatbázist

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const { contacts, total } = await getContacts(page);

  if (total === 0)
    return (
      <p className="p-4 text-sm text-text/55">Nincs még beérkezett üzenet.</p>
    );

  const pages = Math.ceil(total / PAGE_SIZE);
  if (page > pages) redirect(`?page=${pages}`);

  return (
    <div className="w-full rounded-md border border-text/50">
      <ContactsComp contacts={contacts} total={total} />
      <Pagination page={page} pages={pages} />
    </div>
  );
}

export default function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="p-4 text-sm text-text/55">Üzenetek betöltése...</p>
      }
    >
      <ContactsContent searchParams={searchParams} />
    </Suspense>
  );
}
