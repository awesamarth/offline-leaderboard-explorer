"use client";

import { OfflineAppProvider } from "@offline-protocol/id-react";

export default function OfflineProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OfflineAppProvider apiKey={process.env.NEXT_PUBLIC_OFFLINE_KEY!}>
      {children}
    </OfflineAppProvider>
  );
}
