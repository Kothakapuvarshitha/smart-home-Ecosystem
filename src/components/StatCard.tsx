interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  tone?: "default" | "success" | "warning" | "destructive" | "primary";
  icon?: React.ReactNode;
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "border-border",
  success: "border-success/40 shadow-[0_0_25px_oklch(0.78_0.2_145/15%)]",
  warning: "border-warning/40 shadow-[0_0_25px_oklch(0.78_0.18_75/15%)]",
  destructive: "border-destructive/40 shadow-threat",
  primary: "border-primary/40 shadow-glow",
};

export function StatCard({ label, value, sub, tone = "default", icon }: StatCardProps) {
  return (
    <div className={`relative overflow-hidden rounded-xl border bg-card p-5 ${toneClasses[tone]}`}>
      <div className="flex items-start justify-between">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
      <div className="mt-2 text-3xl font-semibold text-foreground font-mono">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}
