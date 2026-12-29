import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideProps } from "lucide-react";
import { ForwardRefExoticComponent, RefAttributes } from "react";
import { cn } from "@/lib/utils";

export interface OrderStatItem {
  title: string;
  value: number;
  variant:
  | "primary"
  | "default"
  | "warning"
  | "destructive"
  | "secondary"
  | "success"
  | "outline"
  | "primary-blue";
  icon: ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
  >;
  onClick?: () => void;
}

export const OrderStat: React.FC<{
  stat: OrderStatItem;
  className?: string;
}> = ({ stat, className }) => {
  return (
    <Card
      className={cn(
        stat.onClick && "cursor-pointer hover:opacity-90 transition-opacity",
        className
      )}
      onClick={stat.onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
        <stat.icon className={`h-6 w-6 text-${stat.variant}-foreground`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{stat.value}</div>
      </CardContent>
    </Card>
  );
};
//! Matched the figma but above design looks better, keeping here in case of fallback
// export const OrderStat: React.FC<{ stat: OrderStatItem }> = ({ stat }) => {
//   return (
//       <Card className="overflow-hidden">
//           <CardContent className="p-3 sm:p-4 md:p-5 lg:p-6">
//               <div className="flex items-center justify-between min-space-x-2">
//                   <div className="space-y-2">
//                       <p className="text-sm font-medium text-muted-foreground">
//                           {stat.title}
//                       </p>
//                       <p className="text-2xl font-semibold">{stat.value}</p>
//                   </div>
//                   <Badge
//                       variant={stat.variant}
//                       className="rounded-full p-1 sm:p-2 md:p-3"
//                   >
//                       <stat.icon className="h-6 md:h-8 w-5 md:w-8" />
//                   </Badge>
//               </div>
//           </CardContent>
//       </Card>
//   );
// };

