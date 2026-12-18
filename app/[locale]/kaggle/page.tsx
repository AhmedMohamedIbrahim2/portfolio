import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {ArrowUpRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';

type Params = {locale: string};

const PROFILE = 'https://www.kaggle.com/ahmedmohamedibrahim1';

const COPY = {
  kicker: {en: 'Kaggle', ar: 'Kaggle'},
  title: {en: 'Kaggle Profile', ar: 'ملف Kaggle'},
  lead: {
    en: 'Datasets Expert: published datasets, notebooks and five years on Kaggle.',
    ar: 'خبير مجموعات بيانات: مجموعات منشورة ودفاتر عمل وخمس سنوات على Kaggle.',
  },
  facts: {
    en: ['Datasets Expert', 'Datasets', 'Notebooks', '5 years'],
    ar: ['خبير مجموعات بيانات', 'مجموعات بيانات', 'دفاتر عمل', '٥ سنوات'],
  },
  open: {en: 'Open the Kaggle profile', ar: 'افتح ملف Kaggle'},
  caseStudies: {en: 'See the case studies', ar: 'شاهد دراسات الحالة'},
  cardCaption: {
    en: 'The Kaggle card shared on LinkedIn.',
    ar: 'بطاقة Kaggle على LinkedIn.',
  },
  metaDescription: {
    en: 'Ahmed Mohamed Ibrahim on Kaggle - Datasets Expert, rank 382 of 12,624: published datasets, notebooks and five years of work.',
    ar: 'أحمد محمد إبراهيم على Kaggle - خبير مجموعات بيانات، المرتبة ٣٨٢ من ١٢٬٦٢٤: مجموعات منشورة ودفاتر عمل وخمس سنوات.',
  },
  imageAlt: {
    en: 'Ahmed Mohamed Ibrahim - Kaggle Profile, Datasets Expert, rank 382 of 12,624',
    ar: 'أحمد محمد إبراهيم - ملف Kaggle، خبير مجموعات بيانات، المرتبة ٣٨٢ من ١٢٬٦٢٤',
  },
};

const SITE = 'https://ahmedmohameddata.vercel.app';

export async function generateMetadata({params}: {params: Promise<Params>}): Promise<Metadata> {
  const {locale} = await params;
  const loc = locale === 'ar' ? 'ar' : 'en';
  const title = `${COPY.title[loc]} - Ahmed Mohamed Ibrahim`;
  const description = COPY.metaDescription[loc];
  const image = {url: '/media/og/kaggle.png', width: 1200, height: 630, alt: COPY.imageAlt[loc]};
  return {
    metadataBase: new URL(SITE),
    title,
    description,
    alternates: {canonical: `/${loc}/kaggle`, languages: {en: '/en/kaggle', ar: '/ar/kaggle'}},
    openGraph: {
      title,
      description,
      url: `/${loc}/kaggle`,
      siteName: 'Ahmed Mohamed Ibrahim - Data Analyst',
      images: [image],
      locale: loc === 'ar' ? 'ar_AR' : 'en_US',
      type: 'website',
    },
    twitter: {card: 'summary_large_image', title, description, images: [image.url]},
  };
}

export default async function KagglePage({params}: {params: Promise<Params>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const loc = locale === 'ar' ? 'ar' : 'en';

  return (
    <article>
      <section className="hairline-b">
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
          <p className="index-label">{COPY.kicker[loc]}</p>
          <h1 className="font-[family-name:var(--font-display)] mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            {COPY.title[loc]}
          </h1>
          <p className="text-muted-c mt-4 max-w-xl text-lg leading-relaxed">{COPY.lead[loc]}</p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {COPY.facts[loc].map((fact) => (
              <li
                key={fact}
                className="index-label rounded-full border border-[var(--color-hair-light)] px-3 py-1 dark:border-[var(--color-hair-dark)]"
              >
                {fact}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={PROFILE}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 sm:w-auto"
            >
              {COPY.open[loc]}
              <ArrowUpRight size={16} className="rtl:-scale-x-100" />
            </a>
            <Link
              href="/#work"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--color-hair-light)] px-6 py-3 text-sm font-semibold transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)] sm:w-auto"
            >
              {COPY.caseStudies[loc]}
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
          <figure className="overflow-hidden rounded-xl border border-[var(--color-hair-light)] dark:border-[var(--color-hair-dark)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/og/kaggle.png"
              alt={COPY.imageAlt[loc]}
              width={1200}
              height={630}
              className="block h-auto w-full"
            />
          </figure>
          <figcaption className="index-label mt-4 opacity-60">{COPY.cardCaption[loc]}</figcaption>
        </div>
      </section>
    </article>
  );
}
