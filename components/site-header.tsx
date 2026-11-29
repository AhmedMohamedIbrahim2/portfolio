import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {ThemeToggle} from './theme-toggle';
import {LocaleSwitcher} from './locale-switcher';

export function SiteHeader() {
  const t = useTranslations('nav');
  return (
    <header className="hairline-b sticky top-0 z-40 bg-[var(--color-paper)]/90 backdrop-blur-sm dark:bg-[var(--color-canvas)]/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
          Ahmed<span className="text-[var(--color-accent)]">.</span>Mohamed
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/#work" className="index-label transition-colors hover:text-[var(--color-accent)]">{t('work')}</Link>
          <Link href="/#about" className="index-label transition-colors hover:text-[var(--color-accent)]">{t('about')}</Link>
          <Link href="/#certificates" className="index-label transition-colors hover:text-[var(--color-accent)]">
            {t('certs')}
          </Link>
          <Link href="/#experience" className="index-label transition-colors hover:text-[var(--color-accent)]">{t('experience')}</Link>
          <Link href="/#contact" className="index-label transition-colors hover:text-[var(--color-accent)]">{t('contact')}</Link>
        </nav>
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
