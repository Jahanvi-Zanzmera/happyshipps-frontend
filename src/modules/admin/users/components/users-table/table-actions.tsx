"use client";

import { ArrowDownToLine, MoreHorizontal } from "lucide-react";
import * as React from "react";

import { DetailedUser } from "@/api/admin/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Row } from "@tanstack/react-table";

export function TableActions({ row }: { row: Row<DetailedUser> }) {
    const [open, setOpen] = React.useState(false);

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
                    {!row?.original.isAdminApproved && (
                        <DropdownMenuItem>
                            <ArrowDownToLine className="mr-2 h-4 w-4" />
                            <Button variant={null} className="p-0 h-auto">
                                Approve Account Request
                            </Button>
                        </DropdownMenuItem>
                    )}
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
