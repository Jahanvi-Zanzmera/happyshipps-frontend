"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function NotFound() {
    const router = useRouter();

    return (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm h-full w-full">
            <div className="flex flex-col items-center gap-1 text-center">
                <h3 className="text-2xl font-bold tracking-tight">
                    Page Is Under Construction!
                </h3>
                <p className="text-sm text-muted-foreground">
                    You can visit other pages meanwhile.
                </p>
                <Button className="mt-4" onClick={() => router.push("/")}>
                    Go to Home
                </Button>
            </div>
        </div>
    );
}
