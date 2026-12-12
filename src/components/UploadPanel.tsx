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

/** A sheet of paper in a tray. On hover or drag it lifts out and the highlighter sweeps across a line. */
function DropArt() {
  return (
    <svg className="drop-art" viewBox="0 0 120 100" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="paper-lift">
        <path d="M34 14h34l18 18v50H34z" fill="#fff" stroke="#d9d3c7" strokeWidth="2" />
        <path d="M68 14v18h18" stroke="#d9d3c7" strokeWidth="2" />
        <path d="M42 30h18M42 42h36M42 54h30" stroke="#e1dccf" strokeWidth="4" />
        <rect className="hl-bar" x="40" y="60" width="42" height="8" rx="2" fill="#ffe27a" />
      </g>
      <path className="tray" d="M16 58h88v26a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#e6f4f1" stroke="#0f766e" strokeWidth="2" />
      <path d="M60 82V68M53 74l7-7 7 7" stroke="#0f766e" strokeWidth="3" />
    </svg>
  );
}

/** "Try a school fee circular" becomes "School fee": short enough to sit three to a row. */
function shortName(label: string): string {
  const t = label.replace(/^Try an? /, "").replace(/ (agreement|circular|policy|excerpt)$/i, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export default function UploadPanel({ disabled, text, onText, onPdf, onPhotos, onPasted, onSample }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [showPaste, setShowPaste] = useState(false);

  /** Photos go together as one document. Otherwise the first file is read as a PDF. */
  function route(files: File[]) {
    if (disabled || files.length === 0) return;
    const photos = files.filter((f) => f.type.startsWith("image/"));
    if (photos.length > 0) onPhotos(photos);
    else onPdf(files[0]);
  }

  function drop(e: React.DragEvent) {
    e.preventDefault();
    setOver(false);
    route(Array.from(e.dataTransfer.files));
  }

  const photoInput = (ref: React.RefObject<HTMLInputElement | null>, opts: { multiple?: boolean; capture?: "environment" }) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      multiple={opts.multiple}
      capture={opts.capture}
      className="hidden"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        if (files.length) onPhotos(files);
      }}
    />
  );

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3 lg:overflow-hidden" aria-label="Your document">
      <input
        ref={fileRef}
        type="file"
        accept="application/pdf,image/*"
        multiple
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) route(files);
        }}
      />
      {/* Camera button opens the rear camera directly. The drop zone picks saved PDFs or photos. */}
      {photoInput(cameraRef, { capture: "environment" })}

      {showPaste ? (
        <div id="paste-area" className="fade flex min-h-48 flex-1 flex-col lg:min-h-0">
          <label className="text-sm font-semibold text-muted" htmlFor="paste">
            Text of your document
          </label>
          <textarea
            id="paste"
            autoFocus
            value={text}
            onChange={(e) => onText(e.target.value)}
            className="mt-1 min-h-40 w-full flex-1 resize-none rounded-xl lg:min-h-0 border border-line bg-paper p-3"
            placeholder="Paste the text of your document here"
          />
          {text.trim().length < 40 && text.length > 0 && (
            <p className="mt-1 text-sm text-muted">Paste a little more text (at least 40 characters).</p>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={drop}
          className={`drop group flex min-h-44 flex-1 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border p-5 text-center transition-colors duration-200 disabled:opacity-60 lg:min-h-0 ${
            over ? "over border-brand bg-brand-soft" : "border-line bg-paper hover:border-brand hover:bg-brand-soft"
          }`}
        >
          <DropArt />
          <span className="mt-2 text-lg font-bold leading-snug">Drop a PDF or photos here</span>
          <span className="font-semibold text-brand-dark">or click to choose files</span>
          <span className="short-hide mt-1 text-sm text-muted">PDF or photo, up to 50 pages, 20 MB.</span>
        </button>
      )}

      {showPaste ? (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setShowPaste(false)} className="btn">
            Cancel
          </button>
          <button
            type="button"
            onClick={onPasted}
            disabled={disabled || text.trim().length < 40}
            className="btn btn-primary"
          >
            Explain this text
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => cameraRef.current?.click()} disabled={disabled} className="btn btn-primary">
            <Icon name="camera" /> Take a photo
          </button>
          <button
            type="button"
            onClick={() => setShowPaste(true)}
            disabled={disabled}
            aria-expanded={showPaste}
            aria-controls="paste-area"
            className="btn"
          >
            <Icon name="type" /> Paste text
          </button>
        </div>
      )}

      {!showPaste && (
        <div className="flex flex-col gap-2">
          <span className="short-hide text-center text-sm font-semibold text-muted">No paper with you? Try a sample</span>
          <div className="flex flex-wrap justify-center gap-2 lg:flex-nowrap">
            {SAMPLES.map((s) => (
              <button
                type="button"
                key={s.file}
                onClick={() => onSample(s.file)}
                disabled={disabled}
                aria-label={s.label}
                title={s.label}
                className="inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-full border border-brand bg-brand-soft px-3.5 text-sm font-semibold text-brand-dark transition hover:bg-card disabled:opacity-60 lg:px-3 lg:text-[0.8125rem]"
              >
                <Icon name="file" size={15} className="lg:hidden" />
                <span className="truncate">{shortName(s.label)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="flex items-start gap-1.5 text-xs text-muted">
        <Icon name="lock" size={14} className="mt-0.5" />
        We do not keep your document. It is sent to an AI service (Google Gemini, or Groq when Gemini is busy) to be read, then forgotten.
      </p>
    </section>
  );
}
