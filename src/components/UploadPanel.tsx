"use client";

import { useRef, useState } from "react";
import Icon from "./Icon";
import { SAMPLES } from "./types";

type Props = {
  disabled: boolean;
  text: string;
  onText: (t: string) => void;
  onPdf: (file: File) => void;
  onPhotos: (files: File[]) => void;
  onPasted: () => void;
  onSample: (file: string) => void;
};

export default function UploadPanel({ disabled, text, onText, onPdf, onPhotos, onPasted, onSample }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [showPaste, setShowPaste] = useState(false);

  function drop(e: React.DragEvent) {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (!f || disabled) return;
    if (f.type.startsWith("image/")) onPhotos(Array.from(e.dataTransfer.files));
    else onPdf(f);
  }

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-7" aria-label="Your document">
      <input
        ref={fileRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onPdf(f);
        }}
      />
      <input
        ref={photoRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) onPhotos(files);
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`flex flex-col gap-3 rounded-xl border-2 border-dashed p-4 text-center sm:p-8 ${
          over ? "border-brand bg-brand-soft" : "border-muted/40 bg-paper"
        }`}
      >
        <p className="hidden text-lg font-semibold sm:block">Drop a PDF here, or choose a file</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => photoRef.current?.click()}
            disabled={disabled}
            className="order-1 inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-bold whitespace-nowrap text-white hover:bg-brand-dark disabled:opacity-60 sm:order-2 sm:min-h-12 sm:border sm:border-brand sm:bg-brand-soft sm:text-base sm:text-brand-dark sm:hover:bg-brand-soft"
          >
            <Icon name="camera" /> Take or choose a photo
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={disabled}
            className="order-2 inline-flex min-h-12 items-center whitespace-nowrap justify-center gap-2 rounded-xl border border-brand bg-card px-6 font-bold text-brand-dark hover:bg-brand-soft disabled:opacity-60 sm:order-1 sm:bg-brand sm:text-white sm:hover:bg-brand-dark"
          >
            <Icon name="file" /> Choose a PDF
          </button>
        </div>
        <p className="text-sm text-muted">PDF or photo, up to 50 pages, 20 MB.</p>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowPaste((v) => !v)}
          aria-expanded={showPaste}
          aria-controls="paste-area"
          className="min-h-12 font-semibold text-brand-dark underline underline-offset-4"
        >
          {showPaste ? "Hide paste box" : "Paste text instead"}
        </button>
        {showPaste && (
          <div id="paste-area">
            <label className="block text-sm font-semibold text-muted" htmlFor="paste">
              Text of your document
            </label>
            <textarea
              id="paste"
              value={text}
              onChange={(e) => onText(e.target.value)}
              rows={5}
              className="mt-1 w-full rounded-xl border border-line bg-paper p-3"
              placeholder="Paste the text of your document here"
            />
            <button
              type="button"
              onClick={onPasted}
              disabled={disabled || text.trim().length < 40}
              className="mt-2 min-h-12 w-full rounded-xl bg-brand px-4 font-bold text-white hover:bg-brand-dark disabled:opacity-50 sm:w-auto"
            >
              Explain this text
            </button>
            {text.trim().length < 40 && text.length > 0 && (
              <p className="mt-1 text-sm text-muted">Paste a little more text (at least 40 characters).</p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <p className="mb-2 text-sm font-semibold text-muted">No paper with you? Try a sample</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLES.map((s) => (
            <button
              type="button"
              key={s.file}
              onClick={() => onSample(s.file)}
              disabled={disabled}
              className="min-h-12 rounded-full border border-brand bg-brand-soft px-4 text-sm font-semibold text-brand-dark hover:bg-card disabled:opacity-60"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted">
        We do not keep your document. It is sent to an AI service (Google Gemini, or Groq when Gemini is busy) to be read, then forgotten.
      </p>
    </section>
  );
}
