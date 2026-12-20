import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-6xl">🧭</p>
      <h1 className="mt-4 text-2xl font-bold">الصفحة غير موجودة</h1>
      <p className="mt-2 text-muted">ربما لم يُنشر هذا الدرس بعد.</p>
      <Link href="/levels" className="btn-primary mt-6">
        تصفّح المستويات
      </Link>
    </div>
  );
}
