"use client";

import { dehydratedState, queryClient } from "@/lib/query-client";
import {
    QueryClientProviderProps,
    QueryClientProvider as ReactQueryClientProvider,
    HydrationBoundary,
} from "@tanstack/react-query";

export const QueryClientProvider: React.FC<
    Pick<QueryClientProviderProps, "children">
> = ({ children }) => {
    return (
        <ReactQueryClientProvider client={queryClient}>
            <HydrationBoundary state={dehydratedState}>
                {children}
            </HydrationBoundary>
        </ReactQueryClientProvider>
    );
};
