import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {ArrowRight} from 'lucide-react';
import {projects} from '@/content/projects';
import {showcaseEntries} from '@/content/showcase';
import {ShowcaseShell} from '@/components/showcase-shell';

type Params = {locale: string};

const COPY = {
  kicker: {en: 'Selected dashboards', ar: 'لوحات مختارة'},
  title: {en: 'Dashboard work', ar: 'أعمال اللوحات'},
  intro: {
    en: 'Each one opens on its own page: what the report was for, the dashboard pages themselves, and the data behind them - every number computed from the file.',
    ar: 'كل واحدة لها صفحتها: الغرض من التقرير، وصفحات اللوحة نفسها، والبيانات وراءها - كل رقم محسوب من الملف.',
  },
  open: {en: 'Open', ar: 'افتح'},
};

export async function generateMetadata({params}: {params: Promise<Params>}): Promise<Metadata> {
  const {locale} = await params;
  const loc = locale === 'ar' ? 'ar' : 'en';
  return {
    title: `${COPY.title[loc]} - Ahmed Mohamed Ibrahim`,
    description: COPY.intro[loc],
    alternates: {canonical: `/${loc}/showcase`, languages: {en: '/en/showcase', ar: '/ar/showcase'}},
    robots: {index: false, follow: false, nocache: true, googleBot: {index: false, follow: false}},
  };
}

export default async function ShowcaseIndexPage({params}: {params: Promise<Params>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const loc = locale === 'ar' ? 'ar' : 'en';

  const items = showcaseEntries
    .map((entry) => ({entry, project: projects.find((p) => p.slug === entry.projectSlug)}))
    .filter((row): row is {entry: (typeof showcaseEntries)[number]; project: (typeof projects)[number]} =>
      Boolean(row.project)
    );

  return (
    <ShowcaseShell locale={loc} path="/showcase">
      <section>
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
          <p className="index-label">{COPY.kicker[loc]}</p>
          <h1 className="font-[family-name:var(--font-display)] mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            {COPY.title[loc]}
          </h1>
          <p className="text-muted-c mt-4 max-w-xl text-lg leading-relaxed">{COPY.intro[loc]}</p>
        </div>
      </section>

      <ul className="hairline-t">
        {items.map(({entry, project}, i) => (
          <li key={entry.slug} className="hairline-b">
            <a
              href={`/${loc}/showcase/${entry.slug}`}
              className="group mx-auto flex max-w-5xl items-start gap-6 px-6 py-8 transition-colors hover:bg-[var(--color-sand)]/20 dark:hover:bg-[var(--color-hair-dark)]/20"
            >
              <span className="index-label shrink-0 pt-1 opacity-60">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1">
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight transition-colors group-hover:text-[var(--color-accent)]">
                  {project.title[loc]}
                </p>
                <p className="text-muted-c mt-1 max-w-xl leading-relaxed">{project.tagline[loc]}</p>
                <p className="index-label mt-2 opacity-60">{project.fact[loc]}</p>
              </div>
              <ArrowRight className="shrink-0 self-center text-[var(--color-accent)] transition-transform group-hover:translate-x-1 rtl:-scale-x-100" size={22} />
            </a>
          </li>
        ))}
      </ul>
    </ShowcaseShell>
  );
}
