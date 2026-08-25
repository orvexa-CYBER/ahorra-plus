"use client";

// components/products/tag-input.tsx
//
// Input de etiquetas estilo "chips": permite escribir un nombre y pulsar
// Enter/coma para añadirlo, sugiere etiquetas ya existentes del usuario
// (autocompletado) y permite quitar etiquetas con la X o con Backspace.
// No depende de Supabase: recibe `suggestions` ya cargadas desde el server.

import * as React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  id?: string;
  placeholder?: string;
  maxTags?: number;
}

export function TagInput({
  value,
  onChange,
  suggestions = [],
  id,
  placeholder = "Escribe y pulsa Enter…",
  maxTags = 15,
}: TagInputProps) {
  const [draft, setDraft] = React.useState("");
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  function addTag(raw: string) {
    const name = raw.trim().replace(/,+$/, "");
    if (!name || value.length >= maxTags) return;
    const exists = value.some((t) => t.toLowerCase() === name.toLowerCase());
    if (!exists) onChange([...value, name]);
    setDraft("");
    setShowSuggestions(false);
  }

  function removeTag(name: string) {
    onChange(value.filter((t) => t !== name));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
      removeTag(value[value.length - 1]as string);
    }
  }

  const filteredSuggestions = suggestions
    .filter(
      (s) =>
        s.toLowerCase().includes(draft.toLowerCase()) &&
        !value.some((t) => t.toLowerCase() === s.toLowerCase())
    )
    .slice(0, 6);

  return (
    <div className="relative">
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-xl border border-input bg-background px-2.5 py-1.5",
          "focus-within:outline-none focus-within:ring-2 focus-within:ring-ring"
        )}
      >
        {value.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1 pr-1">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              aria-label={`Quitar etiqueta ${tag}`}
              className="rounded-full p-0.5 hover:bg-secondary/20"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </Badge>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            // Pequeño retraso para permitir el click en una sugerencia antes de cerrarla.
            setTimeout(() => setShowSuggestions(false), 120);
          }}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ""}
          disabled={value.length >= maxTags}
          className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>

      {showSuggestions && filteredSuggestions.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-border bg-card shadow-soft-lg">
          {filteredSuggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => addTag(s)}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-muted"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-1 text-xs text-muted-foreground">
        Pulsa Enter o coma para añadir. {value.length}/{maxTags} etiquetas.
      </p>
    </div>
  );
}
