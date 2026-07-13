'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AnnotationCanvas from '@/components/annotation/AnnotationCanvas';
import ImageSlider from '@/components/annotation/ImageSlider';
import { ImageItem, Polygon, AnnotationData } from '@/types';
import api from '@/lib/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export default function AnnotatePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [polygons, setPolygons] = useState<Polygon[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  useEffect(() => {
    if (!localStorage.getItem('access_token')) { router.replace('/login'); return; }
    fetchImages();
  }, [router]);

  const fetchImages = async () => {
    try {
      const { data } = await api.get<ImageItem[]>('/api/images/');
      setImages(data);
    } catch { /* ignore */ }
  };

  const loadAnnotations = useCallback(async (imageId: number) => {
    try {
      const { data } = await api.get<AnnotationData>(`/api/images/${imageId}/annotations/`);
      setPolygons(data.polygons ?? []);
    } catch {
      setPolygons([]);
    }
  }, []);

  const handleSelectImage = (image: ImageItem) => {
    setSelectedImage(image);
    setPolygons([]);
    setSaveStatus('idle');
    loadAnnotations(image.id);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      // Don't set Content-Type manually here — the browser needs to add the
      // multipart boundary itself. Setting it by hand strips the boundary
      // and Django can't parse the upload.
      const { data } = await api.post<ImageItem>('/api/images/', form);
      setImages((prev) => [data, ...prev]);
      handleSelectImage(data);
    } catch {
      alert('Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteImage = async (id: number) => {
    try {
      await api.delete(`/api/images/${id}/`);
      setImages((prev) => prev.filter((img) => img.id !== id));
      if (selectedImage?.id === id) {
        setSelectedImage(null);
        setPolygons([]);
      }
    } catch { /* ignore */ }
  };

  const handleSave = async () => {
    if (!selectedImage) return;
    setSaving(true);
    try {
      await api.put(`/api/images/${selectedImage.id}/annotations/`, { polygons });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePolygon = (id: string) => {
    setPolygons((prev) => prev.filter((p) => p.id !== id));
  };




  const fileUrl = selectedImage?.file_url || '';
  const imageUrl = selectedImage && fileUrl ? (fileUrl.startsWith('http') ? fileUrl : `${API_BASE}${fileUrl}`) : '';


  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <Navbar />
      <div className="flex flex-1 min-h-0 pt-14">
        {/* Left sidebar */}
        <aside className="w-44 shrink-0 flex flex-col bg-slate-800/50 border-r border-slate-800 p-3 gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            {uploading ? (
              <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            )}
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />

          <ImageSlider
            images={images}
            selectedId={selectedImage?.id ?? null}
            onSelect={handleSelectImage}
            onDelete={handleDeleteImage}
            apiBase={API_BASE}
          />
        </aside>

        {/* Main canvas area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 p-4 gap-3">
          <div className="flex items-center justify-between shrink-0">
            <div>
              <h1 className="text-lg font-bold text-white">Image Annotation</h1>
              <p className="text-xs text-slate-500">Click to place points • Click first point to close polygon • Right-click to cancel</p>
            </div>
            <button
              onClick={handleSave}
              disabled={!selectedImage || saving}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                saveStatus === 'saved'
                  ? 'bg-emerald-600 text-white'
                  : saveStatus === 'error'
                  ? 'bg-red-600 text-white'
                  : 'bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40'
              }`}
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : saveStatus === 'saved' ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Saved
                </>
              ) : (
                'Save annotations'
              )}
            </button>
          </div>

          <div className="flex-1 min-h-0">
            <AnnotationCanvas
              imageUrl={imageUrl}
              polygons={polygons}
              onPolygonsChange={setPolygons}
            />
          </div>

          {/* Polygon list */}
          {polygons.length > 0 && (
            <div className="shrink-0 bg-slate-800/50 border border-slate-700 rounded-xl p-3">
              <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">
                Annotations ({polygons.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {polygons.map((poly, i) => (
                  <div
                    key={poly.id}
                    className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1"
                  >
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: poly.color }} />
                    <span className="text-xs text-slate-300">Polygon {i + 1}</span>
                    <span className="text-xs text-slate-500">({poly.points.length}pts)</span>
                    <button
                      onClick={() => handleDeletePolygon(poly.id)}
                      className="text-slate-600 hover:text-red-400 transition-colors ml-1 text-xs leading-none"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
