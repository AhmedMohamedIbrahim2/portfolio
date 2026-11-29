'use client';

import {useState} from 'react';
import {Mail, Copy, Check} from 'lucide-react';

export function CopyEmail({email, copyLabel, copiedLabel}: {email: string; copyLabel: string; copiedLabel: string}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--color-hair-light)] p-4 transition-colors hover:border-[var(--color-accent)] dark:border-[var(--color-hair-dark)]">
      <Mail size={18} className="shrink-0 text-[var(--color-accent)]" />
      <a href={`mailto:${email}`} className="min-w-0 flex-1 truncate text-sm">
        {email}
      </a>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(email).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          });
        }}
        className="index-label inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--color-accent)]/50 px-2.5 py-1 transition-colors hover:bg-[var(--color-accent)] hover:text-white"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}
