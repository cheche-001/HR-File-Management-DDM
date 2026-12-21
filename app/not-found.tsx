import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-semibold">Record not found</h1>
      <p className="text-gray-500">The page or employee you are looking for does not exist.</p>
      <Link href="/" className="btn-primary">Back to dashboard</Link>
    </div>
  );
}
