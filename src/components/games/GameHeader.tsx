import Breadcrumb, { type BreadcrumbItem } from "./Breadcrumb";

/** Shared page header for every game page: breadcrumb + lowercase heading. */
export default function GameHeader({
  title,
  description,
  breadcrumb,
}: {
  title: string;
  description: string;
  breadcrumb: BreadcrumbItem[];
}) {
  return (
    <div className="mb-8">
      <Breadcrumb items={breadcrumb} />
      <h1 className="mt-4 text-3xl font-bold lowercase tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {description}
      </p>
    </div>
  );
}
