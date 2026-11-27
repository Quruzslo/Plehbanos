import Link from "next/link";

export function getPageNumbers(
  page: number,
  pages: number,
): (number | "...")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);

  const start = Math.max(2, page - 2);
  const end = Math.min(pages - 1, page + 2);

  const result: (number | "...")[] = [1];
  if (start > 2) result.push("...");
  for (let i = start; i <= end; i++) result.push(i);
  if (end < pages - 1) result.push("...");
  result.push(pages);

  return result;
}

const focus =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

export default function Pagination({
  page,
  pages,
}: {
  page: number;
  pages: number;
}) {
  if (pages <= 1) return null;

  return (
    <nav
      aria-label="Oldalak"
      className="border-t border-text/15 px-4 pt-5 pb-4 text-sm"
    >
      <div className="flex flex-wrap items-end justify-between gap-y-4">
        <ol className="order-1 flex w-full items-end tabular-nums sm:order-2 sm:w-auto">
          {getPageNumbers(page, pages).map((n, i) =>
            n === "..." ? (
              <li
                key={`gap-${i}`}
                aria-hidden
                className="flex h-10 flex-1 justify-center border-b border-dashed border-text/25 text-text/35 sm:w-10 sm:flex-none"
              >
                …
              </li>
            ) : (
              <li
                key={n}
                className="flex-1 border-b border-text/25 sm:w-10 sm:flex-none"
              >
                <Mark n={n} current={n === page} />
              </li>
            ),
          )}
        </ol>

        <Step
          href={page > 1 ? `?page=${page - 1}` : undefined}
          className="order-2 sm:order-1"
        >
          Előző
        </Step>

        <Step
          href={page < pages ? `?page=${page + 1}` : undefined}
          className="order-3"
        >
          Következő
        </Step>
      </div>
    </nav>
  );
}

function Mark({ n, current }: { n: number; current: boolean }) {
  const box = "group flex h-10 flex-col items-center justify-between";
  const tick = "motion-safe:transition-[height,background-color]";

  if (current) {
    return (
      <span aria-current="page" className={`${box} font-semibold text-text`}>
        {n}
        <span aria-hidden className={`${tick} h-3 w-0.5 bg-text`} />
      </span>
    );
  }

  return (
    <Link
      href={`?page=${n}`}
      aria-label={`${n}. oldal`}
      className={`${box} ${focus} text-text/55 hover:text-text`}
    >
      {n}
      <span
        aria-hidden
        className={`${tick} h-1.5 w-px bg-text/30 group-hover:h-2.5 group-hover:bg-text/70`}
      />
    </Link>
  );
}

function Step({
  href,
  className,
  children,
}: {
  href?: string;
  className: string;
  children: React.ReactNode;
}) {
  if (!href) {
    return (
      <span aria-disabled="true" className={`${className} py-1 text-text/25`}>
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={`${className} ${focus} py-1 text-text/60 hover:text-text`}
    >
      {children}
    </Link>
  );
}
