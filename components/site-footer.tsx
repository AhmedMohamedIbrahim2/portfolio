import {useTranslations} from 'next-intl';

export function SiteFooter() {
  const t = useTranslations('footer');
  return (
    <footer className="hairline-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <video
            className="h-14 w-24 rounded-lg border border-[var(--color-hair-light)] object-cover dark:border-[var(--color-hair-dark)]"
            src="/media/logo-mark.mp4"
            autoPlay
            muted
            loop
            playsInline
          />
          <p className="index-label">Ahmed.Mohamed - {new Date().getFullYear()}</p>
        </div>
        <p className="text-muted-c max-w-md text-sm leading-relaxed">{t('note')}</p>
      </div>
    </footer>
  );
}
