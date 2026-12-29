import { cn } from "@/lib/utils";
import { OrderStatItem } from "@/modules/admin/orders/components";

interface OrderStatProps {
    stat: OrderStatItem & { onClick?: () => void };
    className?: string;
}

export const OrderStat: React.FC<OrderStatProps> = ({ stat, className }) => {
    return (
        <div 
            className={cn("flex items-center justify-between bg-white rounded-lg shadow p-5 w-full", className)}
            onClick={stat.onClick}
        >
            {/* Rest of your OrderStat component... */}
        </div>
    );
};