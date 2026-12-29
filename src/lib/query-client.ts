import { dehydrate, QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30000,
            refetchOnWindowFocus: false,
        },
    },
});

export const dehydratedState = dehydrate(queryClient);
