import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {ArrowLeft, Download} from 'lucide-react';
import {Link} from '@/i18n/navigation';

type Params = {locale: string};

const COPY = {
  kicker: {en: 'Curriculum vitae', ar: 'السيرة الذاتية'},
  title: {en: 'Data Analyst CV', ar: 'السيرة الذاتية - محلل بيانات'},
  lead: {
    en: 'One page, ATS-ready: SQL, Python, Power BI and Excel, with the case studies behind them.',
    ar: 'صفحة واحدة جاهزة لأنظمة التوظيف: SQL وPython وPower BI وExcel، ومعها دراسات الحالة التي تثبتها.',
  },
  facts: {
    en: ['Cairo, Egypt', 'One page', 'PDF', 'ATS-ready'],
    ar: ['القاهرة، مصر', 'صفحة واحدة', 'PDF', 'جاهزة لأنظمة التوظيف'],
  },
  download: {en: 'Download PDF', ar: 'تحميل PDF'},
  caseStudies: {en: 'See the case studies', ar: 'شاهد دراسات الحالة'},
  cardCaption: {
    en: 'The CV card shared on LinkedIn - one page, PDF, ATS-ready.',
    ar: 'بطاقة السيرة الذاتية على LinkedIn - صفحة واحدة، PDF، جاهزة لأنظمة التوظيف.',
  },
  metaDescription: {
    en: 'Ahmed Mohamed Ibrahim - one-page, ATS-ready data analyst CV: SQL, Python, Power BI and Excel. Download the PDF.',
    ar: 'أحمد محمد إبراهيم - سيرة ذاتية لمحلل بيانات في صفحة واحدة جاهزة لأنظمة التوظيف: SQL وPython وPower BI وExcel. حمّل الـPDF.',
  },
  imageAlt: {
    en: 'Ahmed Mohamed Ibrahim - Data Analyst CV, one page, ATS-ready, PDF',
    ar: 'أحمد محمد إبراهيم - سيرة ذاتية لمحلل بيانات، صفحة واحدة، جاهزة لأنظمة التوظيف، PDF',
  },
};

const SITE = 'https://ahmedmohameddata.vercel.app';
const PDF = `${SITE}/media/ahmed-mohamed-cv.pdf`;

export async function generateMetadata({params}: {params: Promise<Params>}): Promise<Metadata> {
  const {locale} = await params;
  const loc = locale === 'ar' ? 'ar' : 'en';
  const title = `${COPY.title[loc]} - Ahmed Mohamed Ibrahim`;
  const description = COPY.metaDescription[loc];
  const image = {url: '/media/og/cv.png', width: 1200, height: 630, alt: COPY.imageAlt[loc]};
  return {
    metadataBase: new URL(SITE),
    title,
    description,
    alternates: {canonical: `/${loc}/cv`, languages: {en: '/en/cv', ar: '/ar/cv'}},
    openGraph: {
      title,
      description,
      url: `/${loc}/cv`,
      siteName: 'Ahmed Mohamed Ibrahim - Data Analyst',
      images: [image],
      locale: loc === 'ar' ? 'ar_AR' : 'en_US',
      type: 'website',
    },
    twitter: {card: 'summary_large_image', title, description, images: [image.url]},
  };
}

export default async function CvPage({params}: {params: Promise<Params>}) {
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
              href={PDF}
              download="Ahmed-Mohamed-CV.pdf"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 sm:w-auto"
            >
              <Download size={16} />
              {COPY.download[loc]}
            </a>
            <Link
              href="/#work"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--color-hair-light)] px-6 py-3 text-sm font-semibold transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-hair-dark)] sm:w-auto"
            >
              <ArrowLeft size={16} className="rtl:-scale-x-100" />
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
              src="/media/og/cv.png"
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
