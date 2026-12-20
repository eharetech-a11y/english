import Link from "next/link";

export const metadata = { title: "غير متصل" };

/** Served by the service worker when a page that was never cached is opened offline. */
export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-6xl">📴</p>
      <h1 className="mt-4 text-2xl font-bold">أنت غير متصل بالإنترنت</h1>
      <p className="mt-2 leading-7 text-muted">
        هذه الصفحة لم تُحفظ بعد على جهازك. الدروس التي فتحتها سابقًا أو نزّلتها من صفحة المستوى تعمل دون إنترنت، وكذلك المراجعة وتقدّمك.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className="btn-primary">
          الرئيسية
        </Link>
        <Link href="/review" className="btn-ghost">
          المراجعة
        </Link>
      </div>
    </div>
  );
}
