import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {ShotLightbox} from '@/components/shot-lightbox';
import {Link} from '@/i18n/navigation';
import {ArrowLeft, ArrowRight, ArrowUpRight, Download, Mail} from 'lucide-react';
import {projects} from '@/content/projects';
import {ProjectChart} from '@/components/charts';
import {Reveal} from '@/components/reveal';
import {DatasetExplorer, type CarSalesData} from '@/components/dataset-explorer';
import carSalesData from '@/content/car-sales-aggregates.json';
import {ProjectExplorer} from '@/components/project-explorer';
import {coffeeModel} from '@/content/explorers/coffee';
import {pizzaModel} from '@/content/explorers/pizza';
import {bikeModel} from '@/content/explorers/bike';
import {superstoreModel} from '@/content/explorers/superstore';
import {bmwModel} from '@/content/explorers/bmw';
import {DaxSection} from '@/components/dax-section';

export function generateStaticParams() {
  return projects.flatMap((p) => [
    {locale: 'en', slug: p.slug},
    {locale: 'ar', slug: p.slug},
  ]);
}

export default async function CaseStudyPage({params}: {params: Promise<{locale: string; slug: string}>}) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  const idx = projects.indexOf(project);
  const next = projects[(idx + 1) % projects.length];
  return <CaseStudy locale={locale} slug={slug} nextSlug={next.slug} />;
}

function CaseStudy({locale, slug, nextSlug}: {locale: string; slug: string; nextSlug: string}) {
  const t = useTranslations('work');
  const loc = locale as 'en' | 'ar';
  const project = projects.find((p) => p.slug === slug)!;
  const next = projects.find((p) => p.slug === nextSlug)!;

  return (
    <article>
      <section className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
          <Link href="/#work" className="index-label inline-flex items-center gap-2 transition-colors hover:text-[var(--color-accent)]">
            <ArrowLeft size={14} className="rtl:-scale-x-100" />
            {t('backToWork')}
          </Link>
          <Reveal>
            <p className="index-label mt-10">
              {t('kicker')} - {project.index}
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
              <span className="index-label opacity-60">{project.year}</span>
              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="index-label inline-flex items-center gap-1 rounded-full border border-[var(--color-accent)] px-3 py-1 text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-white"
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
                  className="index-label inline-flex items-center gap-1 rounded-full border border-[var(--color-hair-light)] px-3 py-1 transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)]"
                >
                  {t('viewDataset')}
                  <ArrowUpRight size={12} className="rtl:-scale-x-100" />
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {project.stats && (
        <section className="hairline-b">
          <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 md:grid-cols-3 md:py-12">
            {project.stats.map((stat) => (
              <div key={stat.label.en}>
                <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--color-accent)] md:text-4xl">
                  {stat.value[loc]}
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
          <Reveal>
            <p className="text-muted-c max-w-2xl text-lg leading-relaxed">{project.context[loc]}</p>
          </Reveal>
        </div>
      </section>

      <section className="hairline-b">
        <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-[200px_1fr] md:py-16">
          <p className="index-label pt-1">{t('approach')}</p>
          <div className="space-y-6">
            {project.approach.map((step, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div className="flex gap-4">
                  <span className="index-label pt-1">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-muted-c max-w-2xl leading-relaxed">{step[loc]}</p>
                </div>
              </Reveal>
            ))}
            {!project.hideChart && (
              <Reveal delay={0.1}>
                <div className="rounded-xl border border-[var(--color-hair-light)] p-6 dark:border-[var(--color-hair-dark)]">
                  <ProjectChart project={project} loc={loc} />
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      <section className="hairline-b">
        <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-[200px_1fr] md:py-16">
          <p className="index-label pt-1">{t('outcome')}</p>
          <div className="space-y-4">
            {project.outcome.map((o, i) => (
              <Reveal key={i}>
                <p className="font-[family-name:var(--font-display)] max-w-2xl text-xl leading-relaxed">{o[loc]}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {project.shots && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <p className="index-label">{t('screens')}</p>
            <div className="mt-8 space-y-6">
              {project.shots.map((shot, i) => (
                <Reveal key={shot} delay={i * 0.05}>
                  <ShotLightbox
                    src={shot}
                    alt={`${project.title[loc]} - page ${i + 1}`}
                    caption={project.shotCaptions?.[i]?.[loc]}
                    enlargeLabel={t('enlarge')}
                    closeLabel={t('closeViewer')}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {slug === 'car-sales-analysis' && <DaxSection loc={loc} />}

      <section className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
          <div className="flex flex-col gap-8 rounded-xl border border-[var(--color-accent)]/40 p-8 md:flex-row md:items-end md:justify-between md:p-10">
            <div>
              <p className="index-label text-[var(--color-accent)]">{t('ctaKicker')}</p>
              <p className="font-[family-name:var(--font-display)] mt-3 max-w-md text-2xl font-semibold leading-snug tracking-tight md:text-3xl">
                {t('ctaTitle')}
              </p>
              <p className="text-muted-c mt-2 max-w-sm text-sm leading-relaxed">{t('ctaBody')}</p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href="/media/ahmed-mohamed-cv.pdf"
                download="Ahmed-Mohamed-CV.pdf"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                <Download size={15} />
                {t('ctaCv')}
              </a>
              <a
                href="mailto:ahmedmo77766@gmail.com"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-white"
              >
                <Mail size={15} />
                {t('ctaEmail')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {slug === 'car-sales-analysis' && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <DatasetExplorer data={carSalesData as CarSalesData} locale={loc} />
          </div>
        </section>
      )}

      {slug === 'pizza-sales-analysis' && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <ProjectExplorer model={pizzaModel(loc)} />
          </div>
        </section>
      )}

      {slug === 'sales-dashboard' && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <ProjectExplorer model={superstoreModel(loc)} />
          </div>
        </section>
      )}

      {slug === 'bike-sales-analysis' && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <ProjectExplorer model={bikeModel(loc)} />
          </div>
        </section>
      )}

      {slug === 'bmw-car-sales-dashboard' && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <ProjectExplorer model={bmwModel(loc)} />
          </div>
        </section>
      )}

      {slug === 'coffee-shop-sales-analysis' && (
        <section className="hairline-b">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <ProjectExplorer model={coffeeModel(loc)} />
          </div>
        </section>
      )}

      <section>
        <div className="mx-auto max-w-5xl px-6 py-14">
          <Link href={`/work/${next.slug}`} className="group flex items-center justify-between">
            <div>
              <p className="index-label">{t('nextProject')}</p>
              <p className="font-[family-name:var(--font-display)] mt-2 text-3xl font-semibold tracking-tight transition-colors group-hover:text-[var(--color-accent)]">
                {next.title[loc]}
              </p>
            </div>
            <ArrowRight className="text-[var(--color-accent)] transition-transform group-hover:translate-x-1 rtl:-scale-x-100" size={28} />
          </Link>
        </div>
      </section>
    </article>
  );
}
