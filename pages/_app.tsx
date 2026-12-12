    import type { AppProps } from "next/app"
    import ErrorBoundary from "@/components/error-boundary"
    import { Toaster } from "@/components/ui/toaster"
    import "@/styles/globals.css"

    export default function App({ Component, pageProps }: AppProps) {
    return (
        <ErrorBoundary>
        <Component {...pageProps} />
        <Toaster />
        </ErrorBoundary>
    )
    }

