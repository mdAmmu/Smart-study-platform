import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">Smart Study Platform</h1>
      <p className="mt-2 text-gray-600">Phase 1: Project foundation — create projects and upload files.</p>
      <nav className="mt-6 flex gap-4">
        <Link href="/upload" className="text-blue-600 underline">Upload</Link>
        <Link href="/editor" className="text-blue-600 underline">Editor</Link>
      </nav>
    </main>
  );
}
