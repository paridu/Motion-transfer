import React, { useRef } from 'react';
import { Upload, X, FileVideo, Image as ImageIcon } from 'lucide-react';
import { FileUpload } from '../types';

interface FileUploadZoneProps {
  id: string;
  label: string;
  subLabel: string;
  accept: string;
  currentFile: FileUpload | null;
  onFileSelect: (file: FileUpload | null) => void;
  icon: 'image' | 'video';
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  id,
  label,
  subLabel,
  accept,
  currentFile,
  onFileSelect,
  icon
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onFileSelect({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: result,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && accept.includes(file.type.split('/')[0])) {
      processFile(file);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-300 mb-2">
        {label}
      </label>
      
      {!currentFile ? (
        <div 
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="
            relative group cursor-pointer 
            border-2 border-dashed border-slate-700 hover:border-brand-500 
            rounded-xl bg-slate-900/50 hover:bg-slate-900/80 
            h-48 flex flex-col items-center justify-center 
            transition-all duration-300
          "
        >
          <div className="p-4 rounded-full bg-slate-800 group-hover:bg-brand-500/20 group-hover:scale-110 transition-all duration-300 mb-3">
            {icon === 'image' ? (
              <ImageIcon className="w-6 h-6 text-slate-400 group-hover:text-brand-400" />
            ) : (
              <FileVideo className="w-6 h-6 text-slate-400 group-hover:text-brand-400" />
            )}
          </div>
          <p className="text-sm text-slate-400 font-medium group-hover:text-slate-200">
            Click to upload or drag & drop
          </p>
          <p className="text-xs text-slate-500 mt-1">{subLabel}</p>
          <input 
            ref={inputRef}
            type="file" 
            id={id} 
            className="hidden" 
            accept={accept}
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-black h-48 group">
          {currentFile.mimeType.startsWith('image/') ? (
            <img 
              src={currentFile.previewUrl} 
              alt="Preview" 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
          ) : (
            <video 
              src={currentFile.previewUrl} 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              muted
              loop
              autoPlay
              playsInline
            />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
            <p className="text-white text-sm font-medium truncate">{currentFile.file.name}</p>
            <p className="text-slate-400 text-xs">{(currentFile.file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>

          <button 
            onClick={clearFile}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-red-500 text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};