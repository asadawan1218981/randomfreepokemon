import Link from "next/link";
import type { ReactNode } from "react";

export default function ToolShell({
  name,
  description,
  children,
}: {
  name: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-sm text-slate-500 dark:text-slate-400"
      >
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/tools" className="hover:underline">
          Tools
        </Link>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-slate-700 dark:text-slate-200">
          {name}
        </span>
      </nav>
      <h1 className="text-3xl font-extrabold lowercase tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        {name}
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        {description}
      </p>
      <div className="mt-8">{children}</div>
    </div>
  );
}
