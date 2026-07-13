'use client';
import { ImageItem } from '@/types';

interface Props {
  images: ImageItem[];
  selectedId: number | null;
  onSelect: (image: ImageItem) => void;
  onDelete: (id: number) => void;
  apiBase: string;
}

export default function ImageSlider({ images, selectedId, onSelect, onDelete, apiBase }: Props) {
  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-2 py-8">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-xs text-center">No images yet.<br />Upload one above.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 overflow-y-auto flex-1 pr-1">

      {images && images.map((img) => {
        const fileUrl = img?.file_url || '';
        const src = fileUrl.startsWith('http') ? fileUrl : `${apiBase}${fileUrl}`;
        
        const active = img.id === selectedId;
        return (
          <div
            key={img.id}
            className={`group relative rounded-lg overflow-hidden cursor-pointer border-2 transition-all shrink-0 ${
              active ? 'border-violet-500 shadow-lg shadow-violet-500/20' : 'border-transparent hover:border-slate-600'
            }`}
            onClick={() => onSelect(img)}
          >
            <img
              src={src}
              alt={`Image ${img.id}`}
              className="w-full h-20 object-cover"
            />
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(img.id); }}
              className="absolute top-1 right-1 w-5 h-5 bg-red-500/80 hover:bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
            >
              ×
            </button>
            {active && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500" />
            )}
          </div>
        );
      })}
    </div>
  );
}
