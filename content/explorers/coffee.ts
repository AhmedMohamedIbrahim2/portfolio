import type {ExplorerModel} from '@/components/project-explorer';
import type {AnswerChartModel} from '@/components/answer-chart';
import data from '@/content/coffee-aggregates.json';

type Loc = 'en' | 'ar';
type T = {en: string; ar: string};

const num = (v: number, loc: Loc, d = 0) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);

const money = (v: number, loc: Loc) => {
  if (v >= 1e6) return loc === 'ar' ? `${num(v / 1e6, loc, 2)} مليون دولار` : `$${num(v / 1e6, loc, 2)}M`;
  if (v >= 1e3) return loc === 'ar' ? `${num(v / 1e3, loc, 1)} ألف دولار` : `$${num(v / 1e3, loc, 1)}K`;
  return loc === 'ar' ? `${num(v, loc, 2)} دولار` : `$${num(v, loc, 2)}`;
};

const monthLabel = (m: string, loc: Loc) => {
  const [y, mo] = m.split('-');
  return new Intl.DateTimeFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {month: 'long', year: 'numeric'}).format(
    new Date(Number(y), Number(mo) - 1, 1)
  );
};

const monthShort = (m: string, loc: Loc) => {
  const [y, mo] = m.split('-');
  return new Intl.DateTimeFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {month: 'short', year: '2-digit'}).format(
    new Date(Number(y), Number(mo) - 1, 1)
  );
};

const pick = (t: T, loc: Loc) => t[loc];

export function coffeeModel(loc: Loc): ExplorerModel {
  const d = data;
  const a = d.answers;
  const iso = (s: string) => `\u2068${s}\u2069`;
  const pct = pick({en: '%', ar: '٪'}, loc);
  const DAYS_AR = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

  // One chart per preset answer, built from the same aggregates the answer quotes.
  const charts: Record<string, AnswerChartModel> = {
    topStore: {
      kind: 'bars',
      points: d.stores.map((s) => ({label: s.name, value: s.revenue, display: money(s.revenue, loc)})),
    },
    rankCheck: {
      kind: 'bars',
      points: d.stores.map((s) => ({label: s.name, value: s.tx, display: num(s.tx, loc)})),
    },
    month: {
      kind: 'line',
      points: d.monthly.map((m) => ({label: monthShort(m.m, loc), value: Math.round(m.revenue), display: money(m.revenue, loc)})),
    },
    growth: {
      kind: 'bars',
      points: [
        {label: monthShort(a.growth.first, loc), value: a.growth.firstRevenue, display: money(a.growth.firstRevenue, loc)},
        {label: monthShort(a.growth.last, loc), value: a.growth.lastRevenue, display: money(a.growth.lastRevenue, loc)},
      ],
    },
    hour: {
      kind: 'bars',
      points: [...d.byHour]
        .sort((x, y) => y.tx - x.tx)
        .slice(0, 6)
        .map((h) => ({label: `${h.name}:00`, value: h.tx, display: num(h.tx, loc)})),
    },
    day: {
      kind: 'bars',
      points: d.byDay.map((x, i) => ({label: DAYS_AR[i], value: x.tx, display: num(x.tx, loc)})),
    },
    category: {
      kind: 'bars',
      points: d.categories.slice(0, 6).map((c) => ({label: c.name, value: c.revenue, display: money(c.revenue, loc)})),
    },
    coffeeTea: {
      kind: 'kpi',
      value: `${num(a.coffeeTea.share, loc, 1)}${pct}`,
      label: pick({en: 'Coffee and tea share of revenue', ar: 'حصة القهوة والشاي من الإيراد'}, loc),
    },
    type: {
      kind: 'bars',
      points: d.types.slice(0, 6).map((x) => ({label: x.name, value: x.revenue, display: money(x.revenue, loc)})),
    },
    product: {
      kind: 'kpi',
      value: money(a.product.revenue, loc),
      label: pick({en: 'Top product revenue', ar: 'إيراد أعلى منتج'}, loc),
      caption: a.product.name,
    },
    ticket: {
      kind: 'kpi',
      value: money(a.ticket.avg, loc),
      label: pick({en: 'Average ticket', ar: 'متوسط الفاتورة'}, loc),
    },
    bestTicket: {
      kind: 'bars',
      points: [...d.stores]
        .sort((x, y) => y.revPerTx - x.revPerTx)
        .map((s) => ({label: s.name, value: s.revPerTx, display: money(s.revPerTx, loc)})),
    },
  };

  const kpis = [
    {value: num(d.totals.transactions, loc), label: pick({en: 'Transactions', ar: 'معاملة'}, loc)},
    {value: money(d.totals.revenue, loc), label: pick({en: 'Revenue', ar: 'الإيراد'}, loc)},
    {value: money(d.totals.avgTicket, loc), label: pick({en: 'Average ticket', ar: 'متوسط الفاتورة'}, loc)},
    {value: num(d.totals.products, loc), label: pick({en: 'Products', ar: 'منتج'}, loc)},
  ];

  const questions = [
    {
      id: 'topStore',
      q: {en: 'Which store earns the most?', ar: 'أي فرع يحقّق أعلى إيراد؟'},
      a: {
        en: `${iso(a.topStore.name)} earns the most: ${iso(money(a.topStore.revenue, 'en'))}, ${iso(num(a.topStore.share, 'en', 1))}% of revenue, ahead of ${iso(a.topStore.secondName)} at ${iso(money(a.topStore.secondRevenue, 'en'))}.`,
        ar: `${iso(a.topStore.name)} يحقّق أعلى إيراد: ${iso(money(a.topStore.revenue, 'ar'))}، أي ${iso(num(a.topStore.share, 'ar', 1))}٪ من الإيراد، قبل ${iso(a.topStore.secondName)} بـ${iso(money(a.topStore.secondRevenue, 'ar'))}.`,
      },
      sql: `SELECT store_location, SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY revenue DESC;`,
    },
    {
      id: 'rankCheck',
      q: {en: 'Does the busiest store also earn the most?', ar: 'هل الفرع الأكثر حركة هو الأعلى إيرادًا؟'},
      a: {
        en: `Yes. ${iso(d.stores[0].name)} leads on both: ${iso(num(d.stores[0].tx, 'en'))} transactions and ${iso(money(d.stores[0].revenue, 'en'))}. The three stores sit within one percentage point of each other on revenue.`,
        ar: `نعم. ${iso(d.stores[0].name)} في المقدمة في الاثنين: ${iso(num(d.stores[0].tx, 'ar'))} معاملة و${iso(money(d.stores[0].revenue, 'ar'))}. الفروع الثلاثة متقاربة في الإيراد داخل نقطة مئوية واحدة.`,
      },
      sql: `SELECT store_location, COUNT(*) AS transactions,\n       SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY revenue DESC;`,
    },
    {
      id: 'month',
      q: {en: 'Which month was strongest?', ar: 'أي شهر كان الأقوى؟'},
      a: {
        en: `${iso(monthLabel(a.month.label, 'en'))} brought ${iso(money(a.month.revenue, 'en'))}, the best month in the file.`,
        ar: `${iso(monthLabel(a.month.label, 'ar'))} سجّل ${iso(money(a.month.revenue, 'ar'))}، وهو أفضل شهر في الملف.`,
      },
      sql: `SELECT DATE_TRUNC('month', transaction_date) AS m,\n       SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY revenue DESC\nLIMIT 1;`,
    },
    {
      id: 'growth',
      q: {en: 'How fast did revenue grow?', ar: 'كم سرعة نمو الإيراد؟'},
      a: {
        en: `From ${iso(money(a.growth.firstRevenue, 'en'))} in January to ${iso(money(a.growth.lastRevenue, 'en'))} in June: up ${iso(num(a.growth.pct, 'en', 1))}% in six months.`,
        ar: `من ${iso(money(a.growth.firstRevenue, 'ar'))} في يناير إلى ${iso(money(a.growth.lastRevenue, 'ar'))} في يونيو: نمو ${iso(num(a.growth.pct, 'ar', 1))}٪ في ستة أشهر.`,
      },
      sql: `SELECT DATE_TRUNC('month', transaction_date) AS m,\n       SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY 1;`,
    },
    {
      id: 'hour',
      q: {en: 'What is the busiest hour?', ar: 'ما أكثر ساعة ازدحامًا؟'},
      a: {
        en: `${iso(`${String(a.hour.hour).padStart(2, '0')}:00`)} is the peak, with ${iso(num(a.hour.tx, 'en'))} transactions.`,
        ar: `${iso(`${String(a.hour.hour).padStart(2, '0')}:00`)} هي الذروة، بـ${iso(num(a.hour.tx, 'ar'))} معاملة.`,
      },
      sql: `SELECT EXTRACT(HOUR FROM transaction_time) AS hr, COUNT(*) AS transactions\nFROM coffee_sales\nGROUP BY 1\nORDER BY transactions DESC\nLIMIT 1;`,
    },
    {
      id: 'day',
      q: {en: 'Which day is busiest?', ar: 'أي يوم هو الأكثر ازدحامًا؟'},
      a: {
        en: `${iso(a.day.name)} carries the most transactions: ${iso(num(a.day.tx, 'en'))}.`,
        ar: `${iso(pick({en: a.day.name, ar: 'الجمعة'}, loc))} يحمل أكبر عدد معاملات: ${iso(num(a.day.tx, 'ar'))}.`,
      },
      sql: `SELECT TO_CHAR(transaction_date, 'Day') AS day, COUNT(*) AS transactions\nFROM coffee_sales\nGROUP BY 1\nORDER BY transactions DESC\nLIMIT 1;`,
    },
    {
      id: 'category',
      q: {en: 'Which category earns most?', ar: 'أي فئة تحقّق أعلى إيراد؟'},
      a: {
        en: `${iso(a.category.name)} leads with ${iso(money(a.category.revenue, 'en'))}, ${iso(num(a.category.share, 'en', 1))}% of revenue.`,
        ar: `${iso(pick({en: a.category.name, ar: 'القهوة'}, loc))} في المقدمة بـ${iso(money(a.category.revenue, 'ar'))}، أي ${iso(num(a.category.share, 'ar', 1))}٪ من الإيراد.`,
      },
      sql: `SELECT product_category, SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY revenue DESC\nLIMIT 1;`,
    },
    {
      id: 'coffeeTea',
      q: {en: 'How much is drinks, not food?', ar: 'كم حصة المشروبات مقابل الطعام؟'},
      a: {
        en: `Coffee and tea together are ${iso(num(a.coffeeTea.share, 'en', 1))}% of revenue. Bakery and the rest make up the difference.`,
        ar: `القهوة والشاي معًا ${iso(num(a.coffeeTea.share, 'ar', 1))}٪ من الإيراد، والباقي للمخبوزات.`,
      },
      sql: `SELECT product_category, SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nWHERE product_category IN ('Coffee', 'Tea')\nGROUP BY 1;`,
    },
    {
      id: 'type',
      q: {en: 'Which product type leads?', ar: 'أي نوع منتج في المقدمة؟'},
      a: {
        en: `${iso(a.type.name)} is the top type at ${iso(money(a.type.revenue, 'en'))}.`,
        ar: `${iso(pick({en: a.type.name, ar: 'بارِستا إسبريسو'}, loc))} هو النوع الأول بـ${iso(money(a.type.revenue, 'ar'))}.`,
      },
      sql: `SELECT product_type, SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY revenue DESC\nLIMIT 1;`,
    },
    {
      id: 'product',
      q: {en: 'Which single product earns most?', ar: 'أي منتج منفرد يحقّق أعلى إيراد؟'},
      a: {
        en: `${iso(a.product.name)} earns the most of any product: ${iso(money(a.product.revenue, 'en'))}.`,
        ar: `${iso(a.product.name)} هو الأعلى إيرادًا بين المنتجات: ${iso(money(a.product.revenue, 'ar'))}.`,
      },
      sql: `SELECT product_detail, SUM(transaction_qty * unit_price) AS revenue\nFROM coffee_sales\nGROUP BY 1\nORDER BY revenue DESC\nLIMIT 1;`,
    },
    {
      id: 'ticket',
      q: {en: 'What is the average ticket?', ar: 'ما متوسط الفاتورة؟'},
      a: {
        en: `Average ticket is ${iso(money(a.ticket.avg, 'en'))} across ${iso(num(d.totals.transactions, 'en'))} transactions.`,
        ar: `متوسط الفاتورة ${iso(money(a.ticket.avg, 'ar'))} عبر ${iso(num(d.totals.transactions, 'ar'))} معاملة.`,
      },
      sql: `SELECT ROUND(SUM(transaction_qty * unit_price) / COUNT(*), 2) AS avg_ticket\nFROM coffee_sales;`,
    },
    {
      id: 'bestTicket',
      q: {en: 'Which store has the highest ticket?', ar: 'أي فرع لديه أعلى فاتورة؟'},
      a: {
        en: `${iso(a.ticket.bestName)} rings the highest average ticket: ${iso(money(a.ticket.best, 'en'))} per transaction, even though it is the smallest store by revenue.`,
        ar: `${iso(a.ticket.bestName)} لديه أعلى متوسط فاتورة: ${iso(money(a.ticket.best, 'ar'))} للمعاملة، رغم أنه الأصغر إيرادًا.`,
      },
      sql: `SELECT store_location, ROUND(SUM(transaction_qty * unit_price) / COUNT(*), 2) AS avg_ticket\nFROM coffee_sales\nGROUP BY 1\nORDER BY avg_ticket DESC;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the coffee data', ar: 'اسأل بيانات المقهى'}, loc),
    intro: pick(
      {
        en: '149,116 transactions across three stores, January to June 2023, summarised at build time. Only group totals are published: no transaction rows, no order identifiers.',
        ar: '١٤٩٬١١٦ معاملة عبر ثلاثة فروع، من يناير إلى يونيو ٢٠٢٣، مُلخّصة وقت البناء. لا تُنشر إلا الإجماليات: بلا صفوف معاملات ولا معرّفات طلبات.',
      },
      loc
    ),
    meta: pick({en: '149,116 transactions · 80 products · 3 stores · Jan-Jun 2023', ar: '١٤٩٬١١٦ معاملة · ٨٠ منتجًا · ٣ فروع · يناير-يونيو ٢٠٢٣'}, loc),
    kpis,
    trend: {
      title: pick({en: 'Monthly revenue', ar: 'الإيراد الشهري'}, loc),
      caption: pick({en: 'revenue', ar: 'إيراد'}, loc),
      points: d.monthly.map((m) => ({label: monthShort(m.m, loc), value: Math.round(m.revenue)})),
    },
    charts: [
      {
        title: pick({en: 'Revenue by store', ar: 'الإيراد حسب الفرع'}, loc),
        items: d.stores.map((s) => ({name: s.name, value: s.revenue, label: money(s.revenue, loc)})),
      },
      {
        title: pick({en: 'Transactions by hour', ar: 'المعاملات حسب الساعة'}, loc),
        items: d.byHour.map((h) => ({name: `${h.name}:00`, value: h.tx, label: num(h.tx, loc)})),
      },
      {
        title: pick({en: 'Transactions by day', ar: 'المعاملات حسب اليوم'}, loc),
        items: d.byDay.map((x) => ({
          name: pick({en: x.name, ar: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'][d.byDay.indexOf(x)]}, loc),
          value: x.tx,
          label: num(x.tx, loc),
        })),
      },
      {
        title: pick({en: 'Revenue by category', ar: 'الإيراد حسب الفئة'}, loc),
        items: d.categories.map((c) => ({name: c.name, value: c.revenue, label: money(c.revenue, loc)})),
      },
      {
        title: pick({en: 'Top product types', ar: 'أعلى أنواع المنتجات'}, loc),
        items: d.types.map((t) => ({name: t.name, value: t.revenue, label: money(t.revenue, loc)})),
      },
    ],
    sqlLabel: pick({en: 'Query', ar: 'الاستعلام'}, loc),
    questions: questions.map((q) => ({
      id: q.id,
      question: pick(q.q, loc),
      answer: pick(q.a, loc),
      sql: q.sql,
      chart: charts[q.id],
    })),
    credit: pick(
      {
        en: 'Data: Coffee Shop Sales dataset by Ahmed Mohamed Ibrahim (Kaggle). Aggregates computed at build time.',
        ar: 'البيانات: مجموعة Coffee Shop Sales لأحمد محمد إبراهيم (Kaggle). الإجماليات محسوبة وقت البناء.',
      },
      loc
    ),
  };
}
