'use client';

import { useState } from 'react';
import Link from 'next/link'; 
import { useRouter } from 'next/navigation';
import { useEditorStore } from '@/stores/useEditorStore';

export default function UploadPage() {
  const router = useRouter();
  const [projectId, setProjectId] = useState('');
  const [projectName, setProjectName] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [analyzeFile, setAnalyzeFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<{ fileId: string; url: string; type: string; size: number } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: projectName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create project');
      setCreatedId(data.projectId);
      setProjectId(data.projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !projectId) {
      setError('Create a project and select a file first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.set('file', file);
      formData.set('projectId', projectId);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      setUploadResult({
        fileId: data.fileId,
        url: data.url,
        type: data.type,
        size: data.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyzeFile(e: React.FormEvent) {
    e.preventDefault();
    if (!analyzeFile) return;
    setError('');
    setLoading(true);
    console.log('Analyzing file:', analyzeFile.name, analyzeFile.type);

    try {
      const isPDF = analyzeFile.type === 'application/pdf' || 
                    analyzeFile.name.toLowerCase().endsWith('.pdf');
      
      const { setPages, setCanvasSize } = useEditorStore.getState();

      if (isPDF) {
        console.log('Detected PDF, rendering locally...');
        try {
          const { renderPDF } = await import('@/core/pdf/pdfRenderer');
          const canvases = await renderPDF(analyzeFile);
          console.log(`Rendered ${canvases.length} pages.`);
          
          if (canvases.length === 0) {
            throw new Error('PDF has no pages or failed to render.');
          }

          const firstCanvas = canvases[0];
          setCanvasSize(firstCanvas.width, firstCanvas.height);

          const pages = canvases.map((canvas: HTMLCanvasElement, i: number) => ({
            id: `page-${Date.now()}-${i}`,
            layers: [],
            background: canvas.toDataURL('image/png')
          }));

          console.log('Pages prepared, updating store and navigating...');
          setPages(pages);
          
          setTimeout(() => {
            router.push('/editor');
          }, 100);
          return;
        } catch (err) {
          console.error('PDF Rendering failed:', err);
          setError(err instanceof Error ? `PDF Error: ${err.message}` : 'Failed to render PDF pages locally.');
          setLoading(false);
          return;
        }
      }

      console.log('Non-PDF file, sending to backend...');
      const formData = new FormData();
      formData.append('file', analyzeFile);

      const res = await fetch(`${BACKEND_URL}/api/parse`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Parsing failed');

      if (data.layers) {
        console.log('Layers received from backend, wrapping in page...');
        setPages([{
          id: `page-${Date.now()}`,
          layers: data.layers
        }]);
        router.push('/editor');
      } else {
        throw new Error('No layers returned from parser');
      }
    } catch (err) {
      console.error('Analysis failed:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-8 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800 border-b pb-4">Content Management</h1>
      
      <div className="space-y-10">
        <section className="bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-blue-700">1. Smart Conversion (Recommended)</h2>
          <p className="text-sm text-gray-600 mb-4 italic">Convert PDF, Word, or Image directly into editable canvas layers.</p>
          <form onSubmit={handleAnalyzeFile} className="flex flex-col gap-3">
            <input
              type="file"
              accept=".pdf,.docx,.pptx,image/*"
              onChange={(e) => setAnalyzeFile(e.target.files?.[0] ?? null)}
              className="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              type="submit" 
              disabled={loading || !analyzeFile} 
              className="bg-blue-600 text-white rounded px-4 py-2.5 hover:bg-blue-700 disabled:opacity-50 transition-colors font-semibold shadow-md active:scale-95 transform"
            >
              {loading ? 'Analyzing...' : 'Analyze & Edit'}
            </button>
          </form>
        </section>

        <section className="bg-gray-50 p-6 rounded-xl border">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">2. Legacy Upload</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-2 uppercase text-gray-500 tracking-wider">Project</h3>
              <form onSubmit={handleCreateProject} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Project name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="border rounded px-3 py-2 flex-1 text-sm"
                  required
                />
                <button type="submit" disabled={loading} className="bg-gray-800 text-white rounded px-4 py-2 text-sm hover:bg-black disabled:opacity-50 transition-colors">
                  Create
                </button>
              </form>
              {createdId && <p className="mt-2 text-xs text-green-600 font-medium italic">Project created: {createdId}</p>}
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-medium mb-2 uppercase text-gray-500 tracking-wider">File</h3>
              <form onSubmit={handleUpload} className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Project ID"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="border rounded px-3 py-2 text-sm"
                />
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="border rounded px-3 py-2 text-sm"
                />
                <button type="submit" disabled={loading || !file} className="bg-white border-2 border-green-600 text-green-600 rounded px-4 py-2 text-sm hover:bg-green-50 disabled:opacity-50 transition-colors font-semibold">
                  Store File
                </button>
              </form>
            </div>
          </div>
          {uploadResult && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg text-sm border border-green-100">
              <p className="font-semibold text-green-800 mb-1">Upload Successful!</p>
              <p className="text-green-700 underline truncate"><a href={uploadResult.url} target="_blank" rel="noreferrer">{uploadResult.url}</a></p>
            </div>
          )}
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3">
            <span className="text-lg">⚠️</span>
            <p className="font-medium text-sm">{error}</p>
          </div>
        )}
      </div>

      <div className="mt-12 flex items-center justify-center gap-6 border-t pt-8">
        <Link href="/" className="text-gray-500 hover:text-blue-600 font-medium transition-colors">Home</Link>
        <span className="text-gray-300">|</span>
        <Link href="/editor" className="text-gray-500 hover:text-blue-600 font-medium transition-colors">Go to Editor</Link>
      </div>
    </main>
  );
}

