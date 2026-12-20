import { SimpleMessage } from "@/components/SimpleMessage";

export const metadata = { title: "Offline" };

/** Served by the service worker when a page that was never cached is opened offline. */
export default function OfflinePage() {
  return <SimpleMessage kind="offline" />;
}
