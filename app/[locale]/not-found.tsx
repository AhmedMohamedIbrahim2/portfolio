'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import {projects} from '@/content/projects';

export default function NotFound() {
  const t = useTranslations('notFound');
  const locale = useLocale();
  const loc = (locale === 'ar' ? 'ar' : 'en') as 'en' | 'ar';

  return (
    <article>
      <section className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-28">
          <p className="index-label text-[var(--color-accent)]">{t('kicker')}</p>
          <h1 className="font-[family-name:var(--font-display)] mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            {t('title')}
          </h1>
          <p className="text-muted-c mt-4 max-w-xl text-lg leading-relaxed">{t('body')}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/#work"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              <ArrowLeft size={15} className="rtl:-scale-x-100" />
              {t('work')}
            </Link>
            <Link
              href="/"
              className="index-label inline-flex items-center gap-1 rounded-full border border-[var(--color-hair-light)] px-4 py-2 transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)]"
            >
              {t('home')}
              <ArrowUpRight size={12} className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-5xl px-6 py-14">
          <p className="index-label">{t('list')}</p>
          <div className="mt-6">
            {projects.map((p) => (
              <Link
                key={p.slug}
                href={`/work/${p.slug}`}
                className="hairline-t group flex items-baseline gap-4 py-4 transition-colors last:border-b last:border-[var(--color-hair-light)] hover:bg-[var(--color-sand)]/30 dark:last:border-[var(--color-hair-dark)] dark:hover:bg-[var(--color-hair-dark)]/30"
              >
                <span className="index-label px-2">{p.index}</span>
                <span className="font-[family-name:var(--font-display)] px-2 text-lg font-semibold tracking-tight transition-colors group-hover:text-[var(--color-accent)]">
                  {p.title[loc]}
                </span>
                <ArrowUpRight
                  className="ms-auto me-2 text-[var(--color-accent)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                  size={16}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
