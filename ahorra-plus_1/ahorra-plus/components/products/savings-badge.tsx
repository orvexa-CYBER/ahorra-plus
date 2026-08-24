import { TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPercentage } from "@/lib/calculations/savings";

interface SavingsBadgeProps {
  percentage: number;
  isOverpaid: boolean;
  className?: string;
}

/**
 * Muestra el porcentaje de ahorro (verde) o de sobreprecio (rojo/ámbar).
 * Nunca etiquetes un sobreprecio como "ahorro": la distinción visual es intencional.
 */
export function SavingsBadge({ percentage, isOverpaid, className }: SavingsBadgeProps) {
  const Icon = isOverpaid ? TrendingUp : TrendingDown;
  return (
    <Badge variant={isOverpaid ? "destructive" : "success"} className={className}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {isOverpaid ? "Sobreprecio" : "Ahorro"} {formatPercentage(percentage)}
    </Badge>
  );
}
