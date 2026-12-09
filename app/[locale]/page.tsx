import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ArrowUpRight, Phone, Globe} from 'lucide-react';
import {StatBand} from '@/components/stat-band';
import {Sparkline} from '@/components/charts';
import {ShotPicture} from '@/components/shot-picture';
import {CopyEmail} from '@/components/copy-email';
import {ParallaxPhoto} from '@/components/parallax-photo';
import {Reveal} from '@/components/reveal';
import {projects} from '@/content/projects';

export default async function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <Home locale={locale} />;
}

function Home({locale}: {locale: string}) {
  const t = useTranslations();
  const loc = locale as 'en' | 'ar';

  return (
    <>
      {/* HERO */}
      <section className="hairline-b">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <p className="index-label">{t('hero.kicker')}</p>
            <h1 className="font-[family-name:var(--font-display)] mt-4 text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
              {t('hero.name')}
            </h1>
            <p className="mt-3 text-xl text-[var(--color-accent)]">{t('hero.role')}</p>
            <p className="index-label mt-3 opacity-80">{t('hero.ribbon')}</p>
            <p className="text-muted-c mt-5 max-w-md text-lg leading-relaxed">{t('hero.intro')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/#work"
                className="rounded-full bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                {t('hero.ctaWork')}
              </Link>
              <a
                href="/media/ahmed-mohamed-cv.pdf"
                download="Ahmed-Mohamed-CV.pdf"
                className="rounded-full border border-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-white"
              >
                {t('hero.ctaCv')}
              </a>
            </div>
            <p className="index-label mt-8 opacity-70">{t('hero.location')}</p>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--color-accent)]/50 px-3 py-1 text-xs text-[var(--color-accent)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-accent)] opacity-60"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-accent)]"></span>
              </span>
              {t('hero.current')}
            </p>
          </div>
          <Reveal delay={0.15}>
            <ParallaxPhoto src="/media/photo-original.jpg" alt={t('about.photoAlt')} />
          </Reveal>
        </div>
      </section>

      {/* STATS */}
      <section className="hairline-b">
        <StatBand
          stats={(t.raw('stats.items') as {value: number; suffix?: string; label: string}[])}
          toolsTicker={(t.raw('stats.ticker') as string[])}
        />
      </section>

      {/* ABOUT */}
      <section id="about" className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <Reveal>
            <p className="index-label">{t('about.kicker')}</p>
            <h2 className="font-[family-name:var(--font-display)] mt-3 max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
              {t('about.title')}
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <Reveal delay={0.1}>
              <p className="text-muted-c leading-relaxed">{t('about.body')}</p>
              <h3 className="index-label mt-8">{t('about.skillsTitle')}</h3>
              <div className="mt-4 space-y-4 text-sm">
                {([
                  {k: 'programming', items: ['Python', 'SQL']},
                  {k: 'analysis', items: ['Pandas', 'NumPy', 'Data Cleaning', 'EDA', 'Statistics']},
                  {k: 'spreadsheets', items: ['Excel', 'Pivot Tables', 'Slicers']},
                  {k: 'viz', items: ['Power BI', 'DAX', 'Power Query', 'Tableau']},
                  {k: 'db', items: ['MySQL', 'SQL Server']},
                  {k: 'concepts', items: ['Star Schema', 'ETL']},
                  {k: 'soft', items: loc === 'ar' ? ['حل المشكلات', 'التفكير النقدي', 'التواصل', 'السرد بالبيانات'] : ['Problem Solving', 'Critical Thinking', 'Communication', 'Storytelling']},
                  {k: 'lang', items: loc === 'ar' ? ['العربية (لغة أم)', 'الإنجليزية'] : ['Arabic (Native)', 'English']},
                ] as const).map((g) => (
                  <div key={g.k}>
                    <p className="index-label opacity-80">{t(`about.skills.${g.k}`)}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {g.items.map((item) => (
                        <span key={item} className="rounded-full border border-[var(--color-hair-light)] px-3 py-1 text-xs text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)] dark:text-[var(--color-paper)]">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <figure className="space-y-8">
                <div>
                  <video
                    className="w-full rounded-xl border border-[var(--color-hair-light)] dark:border-[var(--color-hair-dark)]"
                    src="/media/intro.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                  <figcaption className="index-label mt-3 opacity-80">{t('about.reel')}</figcaption>
                </div>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <Reveal>
            <p className="index-label">{t('experience.kicker')}</p>
            <h2 className="font-[family-name:var(--font-display)] mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              {t('experience.title')}
            </h2>
          </Reveal>
          <div className="mt-10 space-y-10">
            {(['taly', 'aligner'] as const).map((job, i) => (
              <Reveal key={job} delay={i * 0.1}>
                <article className="grid gap-4 md:grid-cols-[180px_1fr]">
                  <p className="index-label pt-1 opacity-80">{t(`experience.jobs.${job}.period`)}</p>
                  <div>
                    <h3 className="text-xl font-semibold">{t(`experience.jobs.${job}.role`)}</h3>
                    <p className="text-muted-c mt-1 text-sm">{t(`experience.jobs.${job}.company`)}</p>
                    <ul className="text-muted-c mt-4 list-disc space-y-2 ps-5 leading-relaxed">
                      {(t.raw(`experience.jobs.${job}.points`) as string[]).map((point, n) => (
                        <li key={n}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
            <Reveal delay={0.15}>
              <article className="grid gap-4 md:grid-cols-[180px_1fr]">
                <p className="index-label pt-1 opacity-80">{t('experience.education.kicker')}</p>
                <div>
                  <h3 className="text-xl font-semibold">{t('experience.education.degree')}</h3>
                  <p className="text-muted-c mt-1 text-sm">
                    {t('experience.education.school')} - {t('experience.education.period')}
                  </p>
                  <p className="text-muted-c mt-3 text-sm leading-relaxed">{t('experience.education.coursework')}</p>
                </div>
              </article>
            </Reveal>
            <Reveal delay={0.2}>
              <article className="rounded-xl border border-[var(--color-accent)]/40 p-6">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--color-accent)]">
                  {t('experience.nasa.title')}
                </h3>
                <ul className="text-muted-c mt-3 list-disc space-y-2 ps-5 leading-relaxed">
                  <li>{t('experience.nasa.points.0')}</li>
                  <li>{t('experience.nasa.points.1')}</li>
                </ul>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CERTIFICATES */}
      <section id="certificates" className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <Reveal>
            <p className="index-label">{t('certs.kicker')}</p>
            <h2 className="font-[family-name:var(--font-display)] mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              {t('certs.title')}
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-x-10 md:grid-cols-2">
            {(t.raw('certs.items') as string[]).map((cert, i) => (
              <Reveal key={cert} delay={i * 0.04}>
                <div className="hairline-t flex items-baseline gap-4 py-4 last:border-b last:border-[var(--color-hair-light)] dark:last:border-[var(--color-hair-dark)]">
                  <span className="index-label shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-muted-c text-sm leading-relaxed">{cert}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1}>
            <a
              href="https://www.kaggle.com/ahmedmohamedibrahim1"
              target="_blank"
              rel="noreferrer"
              className="group mt-10 block rounded-xl border border-[var(--color-accent)]/40 p-6 transition-colors hover:border-[var(--color-accent)] md:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="index-label text-[var(--color-accent)]">{t('certs.kaggleEyebrow')}</p>
                <span className="index-label opacity-50 transition-opacity group-hover:opacity-100">kaggle.com/ahmedmohamedibrahim1 ↗</span>
              </div>
              <p className="font-[family-name:var(--font-display)] mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
                {t('certs.kaggleTitle')}
              </p>
              <p className="text-muted-c mt-2 max-w-xl text-sm leading-relaxed">{t('certs.kaggleRank')}</p>
              <p className="index-label mt-4 opacity-70">{t('certs.kaggleStats')}</p>
            </a>
          </Reveal>
        </div>
      </section>

      {/* WORK */}
      <section id="work" className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <Reveal>
            <p className="index-label">{t('work.kicker')}</p>
            <h2 className="font-[family-name:var(--font-display)] mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              {t('work.title')}
            </h2>
          </Reveal>
          <div className="mt-8">
            {projects.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}>
                <Link
                  href={`/work/${p.slug}`}
                  className="hairline-t group flex items-start justify-between gap-4 py-6 md:items-center transition-colors last:border-b last:border-[var(--color-hair-light)] hover:bg-[var(--color-sand)]/30 dark:last:border-[var(--color-hair-dark)] dark:hover:bg-[var(--color-hair-dark)]/30"
                >
                  <div className="flex items-baseline gap-3 px-2 md:gap-5">
                    <span className="index-label">{p.index}</span>
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight transition-colors group-hover:text-[var(--color-accent)] md:text-2xl">
                        {p.title[loc]}
                      </h3>
                      <p className="text-muted-c mt-1 text-sm">{p.tagline[loc]}</p>
                    </div>
                  </div>
                  <div className="relative flex items-center gap-3 px-2 pt-1 md:pt-0">
                    <span className={`hidden items-center gap-3 md:flex${p.shots?.length ? ' transition-opacity duration-300 group-hover:opacity-0' : ''}`}>
                      <Sparkline data={p.chartData} />
                      <span className="index-label rounded-full border border-[var(--color-hair-light)] px-3 py-1 dark:border-[var(--color-hair-dark)]">
                        {p.fact[loc]}
                      </span>
                      <span className="index-label rounded-full border border-[var(--color-accent)]/50 px-3 py-1">
                        {p.tools[0]}
                      </span>
                    </span>
                    {p.shots?.length ? (
                      <span className="pointer-events-none block w-24 shrink-0 md:absolute md:end-8 md:top-1/2 md:z-10 md:w-52 md:-translate-y-1/2 md:scale-95 md:opacity-0 md:transition-all md:duration-300 md:group-hover:scale-100 md:group-hover:opacity-100">
                        <ShotPicture
                          src={p.shots[0].replace('/media/projects/','/media/projects/previews/').replace(/\.(png|jpe?g)$/i,'.webp')}
                          alt={`${p.title[loc]} dashboard`}
                          width={416}
                          height={260}
                          className="aspect-[16/10] w-full rounded border border-[var(--color-hair-light)] object-cover object-top dark:border-[var(--color-hair-dark)] md:rounded-md md:shadow-lg"
                        />
                      </span>
                    ) : null}
                    <ArrowUpRight className="hidden text-[var(--color-accent)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:block rtl:-scale-x-100" size={20} />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <Reveal>
            <p className="index-label">{t('contact.kicker')}</p>
            <h2 className="font-[family-name:var(--font-display)] mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              {t('contact.title')}
            </h2>
            <p className="text-muted-c mt-4 max-w-md leading-relaxed">{t('contact.body')}</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <CopyEmail email="ahmedmo77766@gmail.com" copyLabel={t('contact.copy')} copiedLabel={t('contact.copied')} />
              <a href="tel:+201069008396" className="flex items-center gap-3 rounded-xl border border-[var(--color-hair-light)] p-4 transition-colors hover:border-[var(--color-accent)] dark:border-[var(--color-hair-dark)]">
                <Phone size={18} className="text-[var(--color-accent)]" />
                <span className="text-sm" dir="ltr">+20 106 900 8396</span>
              </a>
              <a href="https://www.linkedin.com/in/ahmedmohameddata" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-[var(--color-hair-light)] p-4 transition-colors hover:border-[var(--color-accent)] dark:border-[var(--color-hair-dark)]">
                <Globe size={18} className="text-[var(--color-accent)]" />
                <span className="text-sm">{t('contact.linkedin')}</span>
              </a>
              <a href="https://www.kaggle.com/ahmedmohamedibrahim1" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-[var(--color-hair-light)] p-4 transition-colors hover:border-[var(--color-accent)] dark:border-[var(--color-hair-dark)]">
                <span className="index-label text-[var(--color-accent)]">k</span>
                <span className="text-sm">{t('contact.kaggle')}</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
