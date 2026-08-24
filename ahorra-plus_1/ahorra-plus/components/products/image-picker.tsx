"use client";

import * as React from "react";
import { UploadCloud, Link2, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_MB } from "@/lib/validations/product-schema";

interface ImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  error?: string;
}

type Mode = "upload" | "url";

/**
 * Sube el archivo al storage de Supabase y devuelve la URL pública.
 * Implementación real a conectar cuando Supabase esté configurado
 * (ver lib/supabase/storage.ts, fase 5).
 */
async function uploadToSupabaseStorage(file: File): Promise<string> {
  // Placeholder: en producción, sustituir por supabase.storage.from("product-images").upload(...)
  // Por ahora, generamos una URL de objeto local para la vista previa inmediata.
  return URL.createObjectURL(file);
}

export function ImagePicker({ value, onChange, error }: ImagePickerProps) {
  const [mode, setMode] = React.useState<Mode>("upload");
  const [isDragging, setIsDragging] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setLocalError("Formato no permitido. Usa JPG, PNG o WebP.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setLocalError(`La imagen no puede superar ${MAX_IMAGE_SIZE_MB} MB.`);
      return;
    }
    setLocalError(null);
    const url = await uploadToSupabaseStorage(file);
    onChange(url);
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button type="button" size="sm" variant={mode === "upload" ? "default" : "outline"} onClick={() => setMode("upload")}>
          <UploadCloud className="h-4 w-4" /> Subir imagen
        </Button>
        <Button type="button" size="sm" variant={mode === "url" ? "default" : "outline"} onClick={() => setMode("url")}>
          <Link2 className="h-4 w-4" /> Usar URL
        </Button>
        {value && (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>
            <ImageOff className="h-4 w-4" /> Quitar
          </Button>
        )}
      </div>

      {mode === "upload" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
            isDragging ? "border-primary bg-accent" : "border-border hover:bg-accent/50"
          )}
        >
          <UploadCloud className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            Arrastra una imagen aquí o <span className="font-medium text-primary">haz clic para seleccionar</span>
          </p>
          <p className="text-xs text-muted-foreground">JPG, PNG o WebP · máx. {MAX_IMAGE_SIZE_MB} MB</p>
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      ) : (
        <Input
          type="url"
          placeholder="https://ejemplo.com/imagen.jpg"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          invalid={!!error}
        />
      )}

      {(localError || error) && <p className="text-sm text-destructive">{localError ?? error}</p>}
    </div>
  );
}
