import React, { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

const BUCKET = 'site-images';

export default function ImageUploadField({
  label = 'Image',
  value = '',
  onChange,
  folder = 'general',
  placeholder = 'https://images.unsplash.com/...',
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || 'jpg'}`;
      const path = `${folder}/${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      if (data?.publicUrl) {
        onChange(data.publicUrl);
      }
    } catch (err) {
      console.error('Image upload error:', err);
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5 text-xs">
      <label className="block font-semibold text-ink">{label}</label>

      <div className="flex items-center gap-3">
        {value ? (
          <img
            src={value}
            alt="Preview"
            className="w-12 h-12 rounded-[10px] object-cover border border-rule bg-paper-2 shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-[10px] border border-dashed border-rule-2 bg-paper-2 flex items-center justify-center text-[10px] text-muted shrink-0">
            No img
          </div>
        )}

        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-pill bg-paper-2 hover:bg-paper-3 text-primary border border-rule-2 font-semibold text-[11px] cursor-pointer disabled:opacity-60 transition-colors"
            >
              {uploading ? 'Uploading...' : '↑ Upload Image'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-[11px] text-muted hover:text-error cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink text-[11px]"
          />
        </div>
      </div>

      {error && <p className="text-[11px] text-error">{error}</p>}
    </div>
  );
}
