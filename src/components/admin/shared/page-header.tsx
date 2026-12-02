import type { ReactNode } from "react";

export default function PageHeader({
  title,
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  if (!title && !description && !action) return null;

  return (
    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 shrink-0">
      <div className="min-w-0">
        {title && (
          <h1 className="text-lg sm:text-xl font-bold text-slate-950 truncate">
            {title}
          </h1>
        )}
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
