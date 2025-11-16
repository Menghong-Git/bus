"use client";

import {
  QueryClient,
  QueryClientProvider as ReactQueryClientProvider,
} from "react-query";
import { ReactNode } from "react";

// Create a client outside the component to avoid re-creating on every render
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function QueryClientProvider({ children }: { children: ReactNode }) {
  return (
    <ReactQueryClientProvider client={queryClient}>
      {children}
    </ReactQueryClientProvider>
  );
}

// Remove this line: export { QueryClient }; // This causes issues
