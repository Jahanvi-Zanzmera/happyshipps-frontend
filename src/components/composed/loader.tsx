import { cn } from "@/lib/utils";
import { ReloadIcon } from "@radix-ui/react-icons";

export default function Loader({ className }: { className?: string }) {
  return (
    <div className={cn("inset-0 flex items-center justify-center", className)}>
      <div className="text-center">
        <ReloadIcon className="animate-spin mx-auto text-primary" />
      </div>
    </div>
  );
}
