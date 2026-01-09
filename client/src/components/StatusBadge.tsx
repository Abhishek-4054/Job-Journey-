import { cn } from "@/lib/utils";

type Status = "Applied" | "Interview" | "Offer" | "Rejected" | "On Hold";

interface StatusBadgeProps {
  status: string; // Using string to be safe, but conceptually Status
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants: Record<Status, string> = {
    Applied: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/30",
    Interview: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30",
    Offer: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30",
    Rejected: "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/30",
    "On Hold": "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30",
  };

  const safeStatus = (Object.keys(variants).includes(status) ? status : "Applied") as Status;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        variants[safeStatus],
        className
      )}
    >
      {status}
    </span>
  );
}
