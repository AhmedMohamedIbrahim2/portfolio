import {daxMeasures, daxNote, daxGroups} from '@/content/dax';

type Loc = 'en' | 'ar';

const COPY = {
  kicker: {en: 'DAX / Measures', ar: 'DAX / المقاييس'},
  title: {en: 'The measures behind the report', ar: 'المقاييس وراء التقرير'},
  intro: {
    en: 'Sixteen measures drive the two pages, from the year-to-date totals down to the colour on each delta card.',
    ar: 'ستة عشر مقياسًا تدير الصفحتين، من إجماليات السنة حتى لون كل بطاقة فرق.',
  },
  noteLabel: {en: 'How this is sourced', ar: 'كيف جُمع هذا'},
};

export function DaxSection({loc}: {loc: Loc}) {
  const groups = daxGroups.filter((g) => daxMeasures.some((m) => m.group.en === g.en));
  return (
    <section className="hairline-b">
      <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
        <p className="index-label">{COPY.kicker[loc]}</p>
        <h2 className="font-[family-name:var(--font-display)] mt-4 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
          {COPY.title[loc]}
        </h2>
        <p className="text-muted-c mt-4 max-w-2xl leading-relaxed">{COPY.intro[loc]}</p>

        <div className="mt-10 space-y-10">
          {groups.map((g) => (
            <div key={g.en}>
              <p className="index-label opacity-60">{g[loc]}</p>
              <ul className="mt-3 hairline-t">
                {daxMeasures
                  .filter((m) => m.group.en === g.en)
                  .map((m) => (
                    <li key={m.name} className="hairline-b py-4 md:flex md:items-baseline md:gap-8">
                      <code
                        className="block shrink-0 font-mono text-sm text-[var(--color-accent)] md:w-64"
                        dir="ltr"
                      >
                        {m.name}
                      </code>
                      <p className="text-muted-c mt-1 max-w-xl text-sm leading-relaxed md:mt-0">{m.desc[loc]}</p>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-[var(--color-hair-light)] p-5 dark:border-[var(--color-hair-dark)]">
          <p className="index-label opacity-60">{COPY.noteLabel[loc]}</p>
          <p className="text-muted-c mt-2 max-w-3xl text-sm leading-relaxed" dir="auto">
            {daxNote[loc]}
          </p>
        </div>
      </div>
    </section>
  );
}
