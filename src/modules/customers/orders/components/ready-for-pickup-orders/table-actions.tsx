"use client";


import { MoreHorizontal, ArrowDownToLine } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/ui/use-toast";
import { useMutation } from "@tanstack/react-query";
import { ApiResponse } from "@/api/common/types";
import { GenerateOrderLabelPayload, OrderLabelResponse } from "@/api/users/types";
import { userApi } from "@/api/users";
import { Order } from "@/api/orders/types";
import NProgress from "nprogress";

interface TableActionsProps {
  data: Order
}

//TODO: Import cvs option is missing
export function TableActions({ data }: TableActionsProps) {
  const [open, setOpen] = React.useState(false);
  const { toast } = useToast();


  const mutation = useMutation<
   ApiResponse<OrderLabelResponse[]>, // Type for the response
    Error,                           // Type for error
    { payload: GenerateOrderLabelPayload }
  >({
    mutationFn: ({ payload }) => userApi.generateOrderLabel(payload),
    onMutate: () => NProgress.start(),
    onSettled: () => NProgress.done(),
    onError: (error) => {
      const errorMessage =
        error.message || "An error occurred. Please try again.";
      toast({
        title: "Oops!",
        description: errorMessage,
        variant: "destructive",
      });
    },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: async(response:any) => {
      // Handle the response here
      if (response[0].labelUrl) {
        const label = response[0].labelUrl;
        const a = document.createElement('a'); 
        a.href = label; 
        a.target = "_blank"
        a.download = label.split('/').pop(); 
        document.body.appendChild(a); 
        a.click();
        document.body.removeChild(a);
      // await DownloadLabelAsPDF(label,'order_label');

      toast({
        title: "Success",
        description: `Label generated.`,
        variant: "primary",
      });
    }
    },
  });
  const handleDownloadLabel = async () => {
    if (data.id) {
      const payload:GenerateOrderLabelPayload = {
        orderIds: [data.id] // Assuming data.id is a string
      };
      await mutation.mutateAsync({ payload })
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <ArrowDownToLine className="mr-2 h-4 w-4" />
            <Button variant={null} className="p-0 h-auto" onClick={handleDownloadLabel}>
              Download Label
            </Button>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
