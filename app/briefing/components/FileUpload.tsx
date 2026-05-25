"use client";

import React, { useRef, useState } from "react";

interface Attachment {
  name: string;
  url: string;
  size: number;
}

interface FileUploadProps {
  label: string;
  subtitle?: string;
  value?: Attachment[];
  onChange: (attachments: Attachment[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  allowedTypes?: string[];
}

export default function FileUpload({
  label,
  subtitle,
  value = [],
  onChange,
  maxFiles = 5,
  maxSizeMB = 10,
  allowedTypes = [".pdf", ".jpg", ".jpeg", ".png"],
}: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = (filesList: FileList) => {
    setErrorMsg("");
    const updated = [...value];

    if (updated.length + filesList.length > maxFiles) {
      setErrorMsg(`Você pode anexar no máximo ${maxFiles} arquivos.`);
      return;
    }

    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i];
      const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;

      // Check file extension
      if (!allowedTypes.includes(extension)) {
        setErrorMsg(
          `Formato inválido: "${file.name}". Tipos permitidos: ${allowedTypes.join(", ")}`
        );
        return;
      }

      // Check file size (in bytes)
      if (file.size > maxSizeMB * 1024 * 1024) {
        setErrorMsg(`O arquivo "${file.name}" excede o limite de ${maxSizeMB}MB.`);
        return;
      }

      // Create a temporary object. In a real integration, we upload this to Supabase Storage.
      // Here, we can create an Object URL for demonstration, which also works for client testing.
      const fileUrl = URL.createObjectURL(file);
      updated.push({
        name: file.name,
        url: fileUrl,
        size: file.size,
      });
    }

    onChange(updated);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    const updated = value.filter((_, i) => i !== index);
    onChange(updated);
  };

  const triggerInput = () => {
    fileInputRef.current?.click();
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="w-full flex flex-col mb-4">
      <label className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black mb-2 select-none">
        {label}
      </label>
      
      {subtitle && (
        <span className="font-sans text-xs text-neutral-400 mb-3 leading-relaxed">
          {subtitle}
        </span>
      )}

      {/* File input (hidden) */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={allowedTypes.join(",")}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Drag & Drop Area */}
      <button
        type="button"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerInput}
        className={`w-full py-10 px-6 text-center transition-all duration-200 border border-dashed flex flex-col items-center justify-center cursor-pointer min-h-[160px] select-none ${
          isDragActive
            ? "border-solid border-black bg-neutral-50"
            : "border-neutral-300 hover:border-black hover:bg-neutral-50"
        }`}
      >
        <span className="font-syne font-bold text-sm uppercase tracking-wide-labels text-black">
          ARRASTE ARQUIVOS AQUI OU CLIQUE PARA SELECIONAR
        </span>
        <span className="font-sans text-xs text-neutral-400 mt-2">
          Formatos permitidos: {allowedTypes.join(", ").toUpperCase()} (máx {maxSizeMB}MB cada, até {maxFiles} arquivos)
        </span>
      </button>

      {/* Error Message */}
      {errorMsg && (
        <span className="font-syne font-bold text-[11px] uppercase tracking-wider text-black mt-3 block">
          {errorMsg}
        </span>
      )}

      {/* Uploaded Files List */}
      {value.length > 0 && (
        <div className="mt-6 flex flex-col gap-2">
          <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400">
            Arquivos Selecionados ({value.length})
          </span>
          {value.map((file, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center p-3 border border-neutral-200 font-sans text-xs"
            >
              <div className="flex flex-col pr-4 overflow-hidden">
                <span className="font-bold text-black truncate select-all">{file.name}</span>
                <span className="text-neutral-400 mt-0.5">{formatBytes(file.size)}</span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="font-syne font-bold text-[10px] uppercase tracking-widest text-black hover:underline cursor-pointer border border-black px-2 py-1 leading-none bg-transparent"
              >
                [X]
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
