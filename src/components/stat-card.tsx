import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: string;
  className?: string;
};

export function StatCard({ label, value, hint, icon, className }: StatCardProps) {
  return (
    <div className={cn("card-elevated p-5", className)}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </p>
        {icon ? (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container text-secondary">
            <Icon name={icon} />
          </span>
        ) : null}
      </div>
      <p className="text-3xl font-extrabold tracking-tight text-on-surface">
        {value}
      </p>
      {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}
