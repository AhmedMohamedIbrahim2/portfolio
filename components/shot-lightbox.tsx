'use client';

import {useRef} from 'react';

type Props = {
  src: string;
  alt: string;
  /** dashboard name shown under the frame */
  caption?: string;
  enlargeLabel: string;
  closeLabel: string;
};

export function ShotLightbox({src, alt, caption, enlargeLabel, closeLabel}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <figure className="m-0">
      <button
        type="button"
        aria-label={enlargeLabel}
        onClick={() => dialogRef.current?.showModal()}
        className="group/shot block w-full cursor-zoom-in overflow-hidden rounded-lg border border-[var(--color-hair-light)] bg-[var(--color-canvas-dark)] transition-colors hover:border-[var(--color-accent)] dark:border-[var(--color-hair-dark)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="block h-auto w-full"
        />
      </button>
      {caption ? (
        <figcaption
          className="mt-3 index-label text-[var(--color-ink)]/55 dark:text-[var(--color-paper)]/50"
          dir="auto"
        >
          {caption}
        </figcaption>
      ) : null}
      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close();
        }}
        className="fixed inset-0 m-auto h-full max-h-none w-full max-w-none border-0 bg-transparent p-4 backdrop:bg-black/85"
      >
        <div className="flex h-full w-full items-center justify-center">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="max-h-[88vh] max-w-[92vw] rounded-lg shadow-2xl" />
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => dialogRef.current?.close()}
              className="absolute -top-3 end-0 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-xs tracking-widest text-white uppercase transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      </dialog>
    </figure>
  );
}
