import React, { useRef } from 'react';
import { Plus, X, Check } from 'lucide-react';
import { FileUpload } from '../types';
import { FileUploadZone } from './FileUploadZone';

interface CharacterSelectorProps {
  images: FileUpload[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onUpload: (file: FileUpload) => void;
  onDelete: (index: number) => void;
}

export const CharacterSelector: React.FC<CharacterSelectorProps> = ({
  images,
  selectedIndex,
  onSelect,
  onUpload,
  onDelete
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      onUpload({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: result,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be selected again if needed
    if (inputRef.current) inputRef.current.value = '';
  };

  // Empty state: Show the large upload zone
  if (images.length === 0) {
    return (
       <FileUploadZone 
          id="character-upload-initial"
          label="Upload Character Image"
          subLabel="PNG, JPG (Max 5MB)"
          accept="image/*"
          icon="image"
          currentFile={null}
          onFileSelect={(f) => f && onUpload(f)}
        />
    );
  }

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-slate-300">
          Select Character
        </label>
        <span className="text-xs text-slate-500">
          {images.length} uploaded
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {/* Add New Button */}
        <div 
          onClick={() => inputRef.current?.click()}
          className="aspect-square rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/50 hover:border-brand-500 hover:bg-slate-800 cursor-pointer flex flex-col items-center justify-center transition-all group"
          role="button"
          aria-label="Add new character"
        >
          <div className="p-2 rounded-full bg-slate-800 group-hover:bg-brand-500/20 mb-1 transition-colors">
            <Plus className="w-5 h-5 text-slate-400 group-hover:text-brand-400" />
          </div>
          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wide group-hover:text-slate-300">Add New</span>
          <input 
            ref={inputRef}
            type="file" 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        {/* Image List */}
        {images.map((img, idx) => (
          <div 
            key={img.previewUrl + idx} // Use previewUrl as key part to be stable
            onClick={() => onSelect(idx)}
            className={`
              relative group cursor-pointer rounded-xl overflow-hidden border-2 transition-all duration-200
              ${selectedIndex === idx 
                ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-lg shadow-brand-500/20 opacity-100 scale-[1.02]' 
                : 'border-transparent border-slate-800 bg-slate-950 opacity-70 hover:opacity-100 hover:border-slate-600'}
            `}
          >
            <div className="aspect-square w-full h-full">
              <img 
                src={img.previewUrl} 
                alt={`Character ${idx + 1}`} 
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Selected Indicator */}
            {selectedIndex === idx && (
              <div className="absolute top-1 left-1 bg-brand-500 text-white rounded-full p-0.5 shadow-sm z-10">
                <Check size={12} strokeWidth={3} />
              </div>
            )}

            {/* Delete Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(idx);
              }}
              className="absolute top-1 right-1 bg-black/60 hover:bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all z-10"
              title="Remove image"
            >
              <X size={12} />
            </button>
            
            {/* Info overlay on hover */}
             <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[10px] text-white truncate font-medium">{img.file.name}</p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};