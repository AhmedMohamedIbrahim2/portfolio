import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {ArrowUpRight} from 'lucide-react';
import {projects} from '@/content/projects';
import {findShowcase, showcaseEntries} from '@/content/showcase';
import {ShowcaseShell} from '@/components/showcase-shell';
import {ShotLightbox} from '@/components/shot-lightbox';
import {DatasetExplorer, type CarSalesData} from '@/components/dataset-explorer';
import {ProjectExplorer} from '@/components/project-explorer';
import {coffeeModel} from '@/content/explorers/coffee';
import {pizzaModel} from '@/content/explorers/pizza';
import {bikeModel} from '@/content/explorers/bike';
import {superstoreModel} from '@/content/explorers/superstore';
import {DaxSection} from '@/components/dax-section';
import carSalesData from '@/content/car-sales-aggregates.json';

type Params = {locale: string; slug: string};

const COPY = {
  caseLabel: {en: 'Case study', ar: 'دراسة حالة'},
};

export function generateStaticParams() {
  return showcaseEntries.flatMap((entry) => [
    {locale: 'en', slug: entry.slug},
    {locale: 'ar', slug: entry.slug},
  ]);
}

export async function generateMetadata({params}: {params: Promise<Params>}): Promise<Metadata> {
  const {locale, slug} = await params;
  const entry = findShowcase(slug);
  const project = entry ? projects.find((p) => p.slug === entry.projectSlug) : undefined;
  if (!entry || !project) return {title: 'Not found', robots: {index: false, follow: false}};
  const loc = locale === 'ar' ? 'ar' : 'en';
  const title = `${project.title[loc]} - Ahmed Mohamed Ibrahim`;
  const description = project.tagline[loc];
  const path = `/showcase/${slug}`;

  return {
    title,
    description,
    alternates: {canonical: `/${loc}${path}`, languages: {en: `/en${path}`, ar: `/ar${path}`}},
    // Reachable only by the link he sends: not indexed, not followed.
    robots: {index: false, follow: false, nocache: true, googleBot: {index: false, follow: false}},
    openGraph: {
      title,
      description,
      url: `/${loc}${path}`,
      siteName: 'Ahmed Mohamed Ibrahim - Data Analyst',
      images: [{url: '/media/og.png', width: 1200, height: 630, alt: title}],
      locale: loc === 'ar' ? 'ar_AR' : 'en_US',
      type: 'article',
    },
  };
}

export default async function ShowcaseProjectPage({params}: {params: Promise<Params>}) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const entry = findShowcase(slug);
  const project = entry ? projects.find((p) => p.slug === entry.projectSlug) : undefined;
  if (!entry || !project) notFound();

  const loc = locale === 'ar' ? 'ar' : 'en';
  const t = await getTranslations({locale, namespace: 'work'});

  return (
    <ShowcaseShell locale={loc} path={`/showcase/${slug}`}>
      <article>
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
            <p className="index-label">
              {COPY.caseLabel[loc]} · {project.year}
            </p>
            <h1 className="font-[family-name:var(--font-display)] mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              {project.title[loc]}
            </h1>
            <p className="text-muted-c mt-4 max-w-xl text-lg leading-relaxed">{project.tagline[loc]}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {project.tools.map((tool) => (
                <span key={tool} className="index-label rounded-full border border-[var(--color-accent)]/50 px-3 py-1">
                  {tool}
                </span>
              ))}
              <span className="index-label rounded-full border border-[var(--color-hair-light)] px-3 py-1 dark:border-[var(--color-hair-dark)]">
                {project.fact[loc]}
              </span>
              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="index-label inline-flex items-center gap-1 transition-colors hover:text-[var(--color-accent)]"
                >
                  {t('viewRepo')}
                  <ArrowUpRight size={12} className="rtl:-scale-x-100" />
                </a>
              )}
              {project.kaggle && (
                <a
                  href={project.kaggle}
                  target="_blank"
                  rel="noreferrer"
                  className="index-label inline-flex items-center gap-1 opacity-70 transition-colors hover:text-[var(--color-accent)]"
                >
                  {t('viewDataset')}
                  <ArrowUpRight size={12} className="rtl:-scale-x-100" />
                </a>
              )}
            </div>
          </div>
        </section>

        {project.stats && (
          <section className="hairline-b">
            <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 md:grid-cols-3 md:py-12">
              {project.stats.map((stat) => (
                <div key={stat.label.en}>
                  <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--color-accent)] md:text-4xl">
                    <bdi dir="auto">{stat.value[loc]}</bdi>
                  </p>
                  <p className="index-label mt-2">{stat.label[loc]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="hairline-b">
          <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-[200px_1fr] md:py-16">
            <p className="index-label pt-1">{t('context')}</p>
            <p className="text-muted-c max-w-2xl text-lg leading-relaxed">{project.context[loc]}</p>
          </div>
        </section>

        <section className="hairline-b">
          <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-[200px_1fr] md:py-16">
            <p className="index-label pt-1">{t('approach')}</p>
            <div className="space-y-6">
              {project.approach.map((step, i) => (
                <div key={i} className="flex gap-4">
                  <span className="index-label pt-1">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-muted-c max-w-2xl leading-relaxed">{step[loc]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="hairline-b">
          <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-[200px_1fr] md:py-16">
            <p className="index-label pt-1">{t('outcome')}</p>
            <div className="space-y-4">
              {project.outcome.map((o, i) => (
                <p key={i} className="font-[family-name:var(--font-display)] max-w-2xl text-xl leading-relaxed">
                  {o[loc]}
                </p>
              ))}
            </div>
          </div>
        </section>

        {project.shots && project.shots.length > 0 && (
          <section className="hairline-b">
            <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
              <p className="index-label">{t('screens')}</p>
              <div className="mt-8 space-y-6">
                {project.shots.map((shot, i) => (
                  <ShotLightbox
                    key={shot}
                    src={shot}
                    alt={`${project.title[loc]} - page ${i + 1}`}
                    caption={project.shotCaptions?.[i]?.[loc]}
                    enlargeLabel={t('enlarge')}
                    closeLabel={t('closeViewer')}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {entry.slug === 'car-sales-analysis' && <DaxSection loc={loc} />}

        <section>
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            {entry.explorer === 'car-sales' && <DatasetExplorer data={carSalesData as CarSalesData} locale={loc} />}
            {entry.explorer === 'coffee' && <ProjectExplorer model={coffeeModel(loc)} />}
            {entry.explorer === 'bike' && <ProjectExplorer model={bikeModel(loc)} />}
            {entry.explorer === 'superstore' && <ProjectExplorer model={superstoreModel(loc)} />}
            {entry.explorer === 'pizza' && <ProjectExplorer model={pizzaModel(loc)} />}
          </div>
        </section>
      </article>
    </ShowcaseShell>
  );
}
