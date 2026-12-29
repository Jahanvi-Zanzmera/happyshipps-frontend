"use client";

import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@/providers/query-client-provider";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import localFont from "next/font/local";
import { CurrentUserProvider } from "./current-user-provider.tsx";
import { Providers } from "./providers";
import Script from 'next/script'

const latoSemibold = localFont({
    src: "./fonts/lato-semibold.woff",
    variable: "--font-lato",
    weight: "100 900",
    display: "swap",
});

//TODO: Forced the light theme for now as delivering light theme is the scope
//* Dark theme can be configured later by using variables properly
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${latoSemibold.variable} antialiased min-h-screen min-w-screen`}
        >
            <head>
                <Script
                    src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}&libraries=places&loading=async`}
                    strategy="beforeInteractive"
                />
            </head>
            <body className="h-full w-full">
                <Providers>
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="light"
                        enableSystem
                        disableTransitionOnChange
                    >
                        <QueryClientProvider>
                            <CurrentUserProvider>
                                {children}
                            </CurrentUserProvider>
                            <ReactQueryDevtools initialIsOpen={false} />
                        </QueryClientProvider>
                        <Toaster />
                    </ThemeProvider>
                </Providers>
            </body>
        </html>
    );
}
