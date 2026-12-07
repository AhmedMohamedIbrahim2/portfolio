import type {ReactNode} from 'react';

/**
 * Chrome for the shareable showcase pages: his name and the page, nothing else.
 * The site header and footer are hidden for these routes without touching the
 * shared layout, so no other page changes.
 */
const HIDE_SITE_CHROME = 'body:has([data-showcase])>header,body:has([data-showcase])>footer{display:none}';

export function ShowcaseShell({
  locale,
  path,
  children,
}: {
  locale: 'en' | 'ar';
  /** path without the locale prefix, e.g. /showcase/car-sales-analysis */
  path: string;
  children: ReactNode;
}) {
  const other = locale === 'en' ? 'ar' : 'en';
  const name = locale === 'ar' ? 'أحمد محمد إبراهيم' : 'Ahmed Mohamed Ibrahim';
  const role = locale === 'ar' ? 'محلل بيانات' : 'Data Analyst';

  return (
    <div data-showcase>
      <style dangerouslySetInnerHTML={{__html: HIDE_SITE_CHROME}} />
      <header className="hairline-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">{name}</p>
            <p className="index-label mt-1 opacity-60">{role}</p>
          </div>
          <a
            href={`/${other}${path}`}
            className="index-label rounded-full border border-[var(--color-hair-light)] px-3 py-2 transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)]"
          >
            {locale === 'en' ? 'عربي' : 'EN'}
          </a>
        </div>
      </header>
      {children}
      <footer className="hairline-t">
        <div className="mx-auto max-w-5xl px-6 py-8">
          <p className="index-label opacity-50">
            {name} · {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
