'use client';

import {useLocale} from 'next-intl';
import {usePathname, useRouter} from '@/i18n/navigation';

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const other = locale === 'en' ? 'ar' : 'en';
  return (
    <button
      onClick={() => router.replace(pathname, {locale: other})}
      className="index-label rounded-full border border-[var(--color-hair-light)] px-3 py-2 transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)]"
      aria-label="Switch language"
    >
      {locale === 'en' ? 'عربي' : 'EN'}
    </button>
  );
}
