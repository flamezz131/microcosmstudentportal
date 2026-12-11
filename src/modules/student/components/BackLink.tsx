import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function BackLink({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ocean"
    >
      <ArrowLeft className="size-4" aria-hidden /> {children}
    </Link>
  );
}
