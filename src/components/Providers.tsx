"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode, Suspense } from "react";
import { ConsultationProvider } from "@/components/ConsultationModal";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={children}>
        <ConsultationProvider>{children}</ConsultationProvider>
      </Suspense>
    </SessionProvider>
  );
}
