import type {Metadata} from 'next';
import {Fraunces, IBM_Plex_Sans, IBM_Plex_Sans_Arabic, JetBrains_Mono} from 'next/font/google';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {ThemeProvider} from 'next-themes';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {SiteHeader} from '@/components/site-header';
import {SiteFooter} from '@/components/site-footer';
import '../globals.css';

const fraunces = Fraunces({subsets: ['latin'], variable: '--font-fraunces', style: ['normal', 'italic']});
const plex = IBM_Plex_Sans({subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex'});
const plexArabic = IBM_Plex_Sans_Arabic({subsets: ['arabic'], weight: ['400', '500', '600', '700'], variable: '--font-plex-arabic'});
const jbMono = JetBrains_Mono({subsets: ['latin'], variable: '--font-jbmono'});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'meta'});
  const title = t('title');
  const description = t('description');
  return {
    metadataBase: new URL('https://ahmedmohameddata.vercel.app'),
    title,
    description,
    alternates: {canonical: `/${locale}`, languages: {en: '/en', ar: '/ar'}},
    openGraph: {
      title,
      description,
      url: `/${locale}`,
      siteName: 'Ahmed Mohamed Ibrahim - Data Analyst',
      images: [{url: '/media/og.png', width: 1200, height: 630, alt: 'Ahmed Mohamed Ibrahim - Data Analyst'}],
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/media/og.png'],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning className={`${fraunces.variable} ${plex.variable} ${plexArabic.variable} ${jbMono.variable}`}>
      <body className="grain">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Ahmed Mohamed Ibrahim',
              jobTitle: 'Data Analyst',
              url: 'https://ahmedmohameddata.vercel.app',
              image: 'https://ahmedmohameddata.vercel.app/media/photo-original.jpg',
              address: {'@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG'},
              sameAs: [
                'https://www.linkedin.com/in/ahmedmohameddata',
                'https://github.com/AhmedMohamedIbrahim2',
                'https://www.kaggle.com/ahmedmohamedibrahim1',
              ],
            }),
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <NextIntlClientProvider>
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
