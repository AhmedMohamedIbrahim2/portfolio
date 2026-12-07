import type {ExplorerModel} from '@/components/project-explorer';
import type {AnswerChartModel} from '@/components/answer-chart';
import data from '@/content/bike-aggregates.json';

type Loc = 'en' | 'ar';
type T = {en: string; ar: string};

const num = (v: number, loc: Loc, d = 0) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);

const money = (v: number, loc: Loc) => {
  if (v >= 1e6) return loc === 'ar' ? `${num(v / 1e6, loc, 2)} مليون دولار` : `$${num(v / 1e6, loc, 2)}M`;
  if (v >= 1e3) return loc === 'ar' ? `${num(v / 1e3, loc, 1)} ألف دولار` : `$${num(v / 1e3, loc, 1)}K`;
  return loc === 'ar' ? `${num(v, loc, 0)} دولار` : `$${num(v, loc, 0)}`;
};

const pick = (t: T, loc: Loc) => t[loc];
const iso = (s: string) => `\u2068${s}\u2069`;

const AGE_AR: Record<string, string> = {Adolescent: 'مراهقون', 'Middle Age': 'متوسطو العمر', Old: 'كبار السن'};
const REGION_AR: Record<string, string> = {
  'North America': 'أمريكا الشمالية',
  Europe: 'أوروبا',
  Pacific: 'المحيط الهادئ',
};
const EDU_AR: Record<string, string> = {
  Bachelors: 'بكالوريوس',
  'Graduate Degree': 'دراسات عليا',
  'Partial College': 'كلية غير مكتملة',
  'High School': 'ثانوية',
  'Partial High School': 'ثانوية غير مكتملة',
};
const OCC_AR: Record<string, string> = {
  Professional: 'مهني',
  Clerical: 'إداري',
  Manual: 'يدوي',
  'Skilled Manual': 'يدوي ماهر',
  Management: 'إدارة',
};
const COMMUTE_AR: Record<string, string> = {
  '0-1 Miles': '٠-١ ميل',
  '1-2 Miles': '١-٢ ميل',
  '2-5 Miles': '٢-٥ ميل',
  '5-10 Miles': '٥-١٠ ميل',
  'More than 10 Miles': 'أكثر من ١٠ أميال',
};
const HOME_AR: Record<string, string> = {Yes: 'مالك', No: 'مستأجر'};
const MARITAL_AR: Record<string, string> = {Single: 'أعزب', Married: 'متزوج'};
const BAND_AR: Record<string, string> = {
  'Under 30K': 'أقل من ٣٠ ألف',
  '30-50K': '٣٠-٥٠ ألف',
  '50-70K': '٥٠-٧٠ ألف',
  '70-90K': '٧٠-٩٠ ألف',
  '90K+': '٩٠ ألف فأكثر',
};

type Row = {name: string; total: number; bought: number; rate: number; avgIncomeBought?: number};
type Labeled = Row & {label: string};

const label = (rows: Row[], map: Record<string, string>, loc: Loc): Labeled[] =>
  rows.map((r) => ({...r, label: pick({en: r.name, ar: map[r.name] ?? r.name}, loc)}));

const bars = (rows: Labeled[], loc: Loc): AnswerChartModel => ({
  kind: 'bars',
  points: rows.map((r) => ({
    label: r.label,
    value: r.rate,
    display: `${num(r.rate, loc, 1)}${loc === 'ar' ? '٪' : '%'}`,
  })),
});

export function bikeModel(loc: Loc): ExplorerModel {
  const d = data;
  const a = d.answers;
  const pct = pick({en: '%', ar: '٪'}, loc);
  const pc = (v: number) => `${num(v, loc, 1)}${pct}`;

  const gender = label(d.gender, {Female: 'أنثى', Male: 'ذكر'}, loc);
  const age = label(d.ageBracket, AGE_AR, loc);
  const commute = label(d.commute, COMMUTE_AR, loc);
  const region = label(d.region, REGION_AR, loc);
  const education = label(d.education, EDU_AR, loc);
  const occupation = label(d.occupation, OCC_AR, loc);
  const cars = label(d.cars, {}, loc).map((r) => ({...r, label: num(Number(r.name), loc)}));
  const home = label(d.homeOwner, HOME_AR, loc);
  const marital = label(d.marital, MARITAL_AR, loc);
  const children = label(d.children, {}, loc).map((r) => ({...r, label: num(Number(r.name), loc)}));
  const bands = label(d.incomeBands, BAND_AR, loc);

  const byRate = (rows: Labeled[]) => [...rows].sort((x, y) => y.rate - x.rate);
  const desc = byRate;
  const b = (rows: Labeled[]) => bars(rows, loc);

  const charts: Record<string, AnswerChartModel> = {
    share: {
      kind: 'kpi',
      value: pc(a.share.rate),
      label: pick({en: 'of 1,000 buyers bought a bike', ar: 'من ١٬٠٠٠ مشترٍ اشتروا دراجة'}, loc),
      caption: `${num(a.share.bought, loc)} ${pick({en: 'bought,', ar: 'اشتروا،'}, loc)} ${num(
        a.share.total - a.share.bought,
        loc
      )} ${pick({en: 'did not', ar: 'لم يشتروا'}, loc)}`,
    },
    income: {
      kind: 'bars',
      points: [
        {
          label: pick({en: 'Bought', ar: 'اشتروا'}, loc),
          value: a.income.boughtAvg,
          display: money(a.income.boughtAvg, loc),
        },
        {
          label: pick({en: 'Did not buy', ar: 'لم يشتروا'}, loc),
          value: a.income.notAvg,
          display: money(a.income.notAvg, loc),
        },
      ],
    },
    age: b(age),
    commute: b(commute),
    region: b(region),
    gender: b(gender),
    education: b(byRate(education)),
    occupation: b(byRate(occupation)),
    cars: b(cars),
    home: b(home),
    marital: b(marital),
    children: b(byRate(children)),
    band: b(bands),
  };

  const questions = [
    {
      id: 'share',
      q: {en: 'What share of buyers bought a bike?', ar: 'ما نسبة من اشتروا دراجة؟'},
      a: {
        en: `${iso(pc(a.share.rate))} of the 1,000 buyers in the file bought one: ${iso(num(a.share.bought, 'en'))} against ${iso(num(a.share.total - a.share.bought, 'en'))} who did not.`,
        ar: `${iso(pc(a.share.rate))} من المشترين الألف في الملف اشتروا: ${iso(num(a.share.bought, 'ar'))} مقابل ${iso(num(a.share.total - a.share.bought, 'ar'))} لم يشتروا.`,
      },
      sql: `SELECT ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers;`,
    },
    {
      id: 'income',
      q: {en: 'Do higher earners buy more?', ar: 'هل يشتري أصحاب الدخل الأعلى أكثر؟'},
      a: {
        en: `Yes, slightly. Buyers average ${iso(money(a.income.boughtAvg, 'en'))} against ${iso(money(a.income.notAvg, 'en'))} for those who walked away - about ${iso(money(a.income.diff, 'en'))} more.`,
        ar: `نعم، بفارق بسيط. متوسط دخل من اشتروا ${iso(money(a.income.boughtAvg, 'ar'))} مقابل ${iso(money(a.income.notAvg, 'ar'))} لمن لم يشتروا - أي نحو ${iso(money(a.income.diff, 'ar'))} أكثر.`,
      },
      sql: `SELECT purchased_bike, ROUND(AVG(income), 0) AS avg_income\nFROM bike_buyers\nGROUP BY 1;`,
    },
    {
      id: 'age',
      q: {en: 'Which age bracket converts best?', ar: 'أي فئة عمرية تشتري أكثر؟'},
      a: {
        en: `Middle Age: ${iso(pc(a.ageBracket.rate))} of ${iso(num(a.ageBracket.total, 'en'))} bought. Adolescent buyers convert at ${iso(
          pc(age.find((r) => r.name === 'Adolescent')?.rate ?? 0)
        )} and older buyers at ${iso(pc(a.lowest.ageBracket.rate))}, the weakest of the three.`,
        ar: `متوسطو العمر: ${iso(pc(a.ageBracket.rate))} من ${iso(num(a.ageBracket.total, 'ar'))} اشتروا. المراهقون ${iso(
          pc(age.find((r) => r.name === 'Adolescent')?.rate ?? 0)
        )} وكبار السن ${iso(pc(a.lowest.ageBracket.rate))}، وهي الأضعف بين الفئات.`,
      },
      sql: `SELECT age_brackets, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1\nORDER BY rate DESC;`,
    },
    {
      id: 'commute',
      q: {en: 'Does commute distance matter?', ar: 'هل مسافة التنقل مهمة؟'},
      a: {
        en: `It is the sharpest split in the file. Riders commuting ${iso(a.commute.name)} buy at ${iso(pc(a.commute.rate))}, while those over 10 miles buy at ${iso(
          pc(a.lowest.commute.rate)
        )}.`,
        ar: `إنها أوضح فجوة في الملف. من يتنقلون ${iso(COMMUTE_AR[a.commute.name] ?? a.commute.name)} يشترون بنسبة ${iso(pc(a.commute.rate))}، أما من يتجاوزون عشرة أميال فبنسبة ${iso(
          pc(a.lowest.commute.rate)
        )}.`,
      },
      sql: `SELECT commute_distance, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1\nORDER BY rate DESC;`,
    },
    {
      id: 'region',
      q: {en: 'Which region converts best?', ar: 'أي منطقة تشتري أكثر؟'},
      a: {
        en: `${iso(pick({en: a.region.name, ar: REGION_AR[a.region.name] ?? a.region.name}, loc))} leads at ${iso(pc(a.region.rate))}, ahead of Europe at ${iso(
          pc(region.find((r) => r.name === 'Europe')?.rate ?? 0)
        )} and North America at ${iso(pc(region.find((r) => r.name === 'North America')?.rate ?? 0))}.`,
        ar: `${iso(pick({en: a.region.name, ar: REGION_AR[a.region.name] ?? a.region.name}, loc))} في المقدمة بنسبة ${iso(pc(a.region.rate))}، ثم أوروبا ${iso(
          pc(region.find((r) => r.name === 'Europe')?.rate ?? 0)
        )} وأمريكا الشمالية ${iso(pc(region.find((r) => r.name === 'North America')?.rate ?? 0))}.`,
      },
      sql: `SELECT region, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1\nORDER BY rate DESC;`,
    },
    {
      id: 'gender',
      q: {en: 'Do men and women differ?', ar: 'هل يختلف الرجال عن النساء؟'},
      a: {
        en: `Barely. Women convert at ${iso(pc(gender[0]?.rate ?? 0))} and men at ${iso(pc(gender[1]?.rate ?? 0))} - a gap small enough to ignore when targeting.`,
        ar: `بالكاد. نسبة النساء ${iso(pc(gender[0]?.rate ?? 0))} والرجال ${iso(pc(gender[1]?.rate ?? 0))} - فرق صغير لا يستحق البناء عليه.`,
      },
      sql: `SELECT gender, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1;`,
    },
    {
      id: 'education',
      q: {en: 'Which education level buys most?', ar: 'أي مستوى تعليمي يشتري أكثر؟'},
      a: {
        en: `${iso(pick({en: a.education.name, ar: EDU_AR[a.education.name] ?? a.education.name}, loc))} converts best at ${iso(pc(a.education.rate))}; partial high school is last at ${iso(
          pc(education.find((r) => r.name === 'Partial High School')?.rate ?? 0)
        )}.`,
        ar: `${iso(pick({en: a.education.name, ar: EDU_AR[a.education.name] ?? a.education.name}, loc))} الأفضل بنسبة ${iso(pc(a.education.rate))}، والثانوية غير المكتملة الأخيرة بـ${iso(
          pc(education.find((r) => r.name === 'Partial High School')?.rate ?? 0)
        )}.`,
      },
      sql: `SELECT education, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1\nORDER BY rate DESC;`,
    },
    {
      id: 'occupation',
      q: {en: 'Which occupation buys most?', ar: 'أي مهنة تشتري أكثر؟'},
      a: {
        en: `${iso(pick({en: a.occupation.name, ar: OCC_AR[a.occupation.name] ?? a.occupation.name}, loc))} is first at ${iso(pc(a.occupation.rate))}; management is last at ${iso(
          pc(occupation.find((r) => r.name === 'Management')?.rate ?? 0)
        )}.`,
        ar: `${iso(pick({en: a.occupation.name, ar: OCC_AR[a.occupation.name] ?? a.occupation.name}, loc))} في المقدمة بـ${iso(pc(a.occupation.rate))}، والإدارة الأخيرة بـ${iso(
          pc(occupation.find((r) => r.name === 'Management')?.rate ?? 0)
        )}.`,
      },
      sql: `SELECT occupation, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1\nORDER BY rate DESC;`,
    },
    {
      id: 'cars',
      q: {en: 'Do car owners still buy bikes?', ar: 'هل يشتري أصحاب السيارات دراجات؟'},
      a: {
        en: `Buyers with no car convert at ${iso(pc(a.cars.rate))}, and the rate falls as the garage fills: ${iso(
          pc(cars.find((r) => r.name === '2')?.rate ?? 0)
        )} at two cars and ${iso(pc(cars.find((r) => r.name === '4')?.rate ?? 0))} at four.`,
        ar: `من لا يملكون سيارة يشترون بنسبة ${iso(pc(a.cars.rate))}، وتنخفض النسبة مع كل سيارة: ${iso(
          pc(cars.find((r) => r.name === '2')?.rate ?? 0)
        )} عند سيارتين و${iso(pc(cars.find((r) => r.name === '4')?.rate ?? 0))} عند أربع.`,
      },
      sql: `SELECT cars, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1\nORDER BY cars;`,
    },
    {
      id: 'home',
      q: {en: 'Does home ownership matter?', ar: 'هل ملكية المنزل مهمة؟'},
      a: {
        en: `No. Renters convert at ${iso(pc(home.find((r) => r.name === 'No')?.rate ?? 0))} and owners at ${iso(
          pc(home.find((r) => r.name === 'Yes')?.rate ?? 0)
        )}, inside a point of each other.`,
        ar: `لا. المستأجرون ${iso(pc(home.find((r) => r.name === 'No')?.rate ?? 0))} والمالكون ${iso(
          pc(home.find((r) => r.name === 'Yes')?.rate ?? 0)
        )}، بفارق أقل من نقطة.`,
      },
      sql: `SELECT home_owner, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1;`,
    },
    {
      id: 'marital',
      q: {en: 'Singles or married couples?', ar: 'العزّاب أم المتزوجون؟'},
      a: {
        en: `Singles convert at ${iso(pc(a.marital.rate))} against ${iso(
          pc(marital.find((r) => r.name === 'Married')?.rate ?? 0)
        )} for married buyers - the clearest lifestyle split after commute distance.`,
        ar: `العزّاب ${iso(pc(a.marital.rate))} مقابل ${iso(
          pc(marital.find((r) => r.name === 'Married')?.rate ?? 0)
        )} للمتزوجين - أوضح فرق في نمط الحياة بعد مسافة التنقل.`,
      },
      sql: `SELECT marital_status, COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1;`,
    },
    {
      id: 'band',
      q: {en: 'Which income band converts best?', ar: 'أي شريحة دخل تشتري أكثر؟'},
      a: {
        en: `${iso(pick({en: a.incomeBand.name, ar: BAND_AR[a.incomeBand.name] ?? a.incomeBand.name}, loc))} leads at ${iso(pc(a.incomeBand.rate))}; under 30K is last at ${iso(
          pc(bands.find((r) => r.name === 'Under 30K')?.rate ?? 0)
        )}. The middle bands barely move.`,
        ar: `${iso(pick({en: a.incomeBand.name, ar: BAND_AR[a.incomeBand.name] ?? a.incomeBand.name}, loc))} في المقدمة بـ${iso(pc(a.incomeBand.rate))}، وأقل من ٣٠ ألف الأخيرة بـ${iso(
          pc(bands.find((r) => r.name === 'Under 30K')?.rate ?? 0)
        )}. الشرائح الوسطى شبه ثابتة.`,
      },
      sql: `SELECT CASE\n         WHEN income < 30000 THEN 'Under 30K'\n         WHEN income < 50000 THEN '30-50K'\n         WHEN income < 70000 THEN '50-70K'\n         WHEN income < 90000 THEN '70-90K'\n         ELSE '90K+' END AS band,\n       COUNT(*) AS buyers,\n       ROUND(100.0 * SUM(CASE WHEN purchased_bike = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM bike_buyers\nGROUP BY 1;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the bike data', ar: 'اسأل بيانات الدراجات'}, loc),
    intro: pick(
      {
        en: '1,000 buyers with twelve demographic attributes and one outcome: did they buy a bike. Summarised at build time. Only group totals and rates are published - no individual buyer, name or income.',
        ar: '١٬٠٠٠ مشترٍ واثنتا عشرة خاصية ديموجرافية ونتيجة واحدة: هل اشتروا دراجة. مُلخّصة وقت البناء. لا تُنشر إلا الإجماليات والنسب - بلا مشترٍ مفرد أو اسم أو دخل.',
      },
      loc
    ),
    meta: pick({en: '1,000 buyers · 12 attributes · 48.1% bought', ar: '١٬٠٠٠ مشترٍ · ١٢ خاصية · ٤٨٫١٪ اشتروا'}, loc),
    sqlLabel: pick({en: 'Query', ar: 'الاستعلام'}, loc),
    kpis: [
      {value: num(d.totals.buyers, loc), label: pick({en: 'Buyers', ar: 'مشترٍ'}, loc)},
      {value: num(d.totals.bought, loc), label: pick({en: 'Bought a bike', ar: 'اشتروا دراجة'}, loc)},
      {value: pc(d.totals.rate), label: pick({en: 'Purchase rate', ar: 'نسبة الشراء'}, loc)},
      {value: money(d.totals.avgIncomeBought, loc), label: pick({en: 'Avg income, buyers', ar: 'متوسط دخل المشترين'}, loc)},
    ],
    charts: [
      {title: pick({en: 'Purchase rate by age bracket', ar: 'نسبة الشراء حسب الفئة العمرية'}, loc), items: desc(age).map((r) => ({name: r.label, value: r.rate, label: pc(r.rate)}))},
      {title: pick({en: 'Purchase rate by commute distance', ar: 'نسبة الشراء حسب مسافة التنقل'}, loc), items: desc(commute).map((r) => ({name: r.label, value: r.rate, label: pc(r.rate)}))},
      {title: pick({en: 'Purchase rate by region', ar: 'نسبة الشراء حسب المنطقة'}, loc), items: desc(region).map((r) => ({name: r.label, value: r.rate, label: pc(r.rate)}))},
      {title: pick({en: 'Purchase rate by income band', ar: 'نسبة الشراء حسب شريحة الدخل'}, loc), items: desc(bands).map((r) => ({name: r.label, value: r.rate, label: pc(r.rate)}))},
      {title: pick({en: 'Purchase rate by number of cars', ar: 'نسبة الشراء حسب عدد السيارات'}, loc), items: cars.map((r) => ({name: r.label, value: r.rate, label: pc(r.rate)}))},
    ],
    questions: questions.map((q) => ({
      id: q.id,
      question: pick(q.q, loc),
      answer: pick(q.a, loc),
      sql: q.sql,
      chart: charts[q.id],
    })),
    credit: pick(
      {
        en: 'Data: Bike Sales dataset by Ahmed Mohamed Ibrahim (Kaggle). Rates computed at build time from the same 1,000 rows behind the dashboard.',
        ar: 'البيانات: مجموعة Bike Sales لأحمد محمد إبراهيم (Kaggle). النسب محسوبة وقت البناء من نفس الألف صف وراء اللوحة.',
      },
      loc
    ),
  };
}
