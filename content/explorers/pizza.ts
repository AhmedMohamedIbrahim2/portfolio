import type {ExplorerModel} from '@/components/project-explorer';
import type {AnswerChartModel} from '@/components/answer-chart';
import data from '@/content/pizza-aggregates.json';

type Loc = 'en' | 'ar';
type T = {en: string; ar: string};

const num = (v: number, loc: Loc, d = 0) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);

const money = (v: number, loc: Loc) => {
  if (v >= 1e6) return loc === 'ar' ? `${num(v / 1e6, loc, 2)} مليون دولار` : `$${num(v / 1e6, loc, 2)}M`;
  if (v >= 1e3) return loc === 'ar' ? `${num(v / 1e3, loc, 1)} ألف دولار` : `$${num(v / 1e3, loc, 1)}K`;
  return loc === 'ar' ? `${num(v, loc, 2)} دولار` : `$${num(v, loc, 2)}`;
};

const monthShort = (m: string, loc: Loc) => {
  const [y, mo] = m.split('-');
  return new Intl.DateTimeFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {month: 'short', year: 'numeric'}).format(
    new Date(Number(y), Number(mo) - 1, 1)
  );
};

const pick = (t: T, loc: Loc) => t[loc];
const iso = (s: string) => `\u2068${s}\u2069`;

const DAYS_AR = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
const DAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function pizzaModel(loc: Loc): ExplorerModel {
  const d = data;
  const a = d.answers;
  const pct = pick({en: '%', ar: '٪'}, loc);

  // One chart per preset answer, built from the same aggregates the answer quotes.
  const charts: Record<string, AnswerChartModel> = {
    revenue: {
      kind: 'kpi',
      value: money(a.revenue.revenue, loc),
      label: pick({en: 'Total revenue', ar: 'إجمالي الإيراد'}, loc),
      caption: `${num(a.revenue.orders, loc)} ${pick({en: 'orders', ar: 'طلب'}, loc)}`,
    },
    aov: {
      kind: 'kpi',
      value: money(a.aov.aov, loc),
      label: pick({en: 'Average order value', ar: 'متوسط قيمة الطلب'}, loc),
      caption: `${num(a.aov.perOrder, loc, 2)} ${pick({en: 'pizzas per order', ar: 'بيتزا في الطلب'}, loc)}`,
    },
    day: {
      kind: 'bars',
      points: d.byDay.map((x, i) => ({
        label: pick({en: DAYS_EN[i], ar: DAYS_AR[i]}, loc),
        value: x.orders,
        display: num(x.orders, loc),
      })),
    },
    hours: {
      kind: 'bars',
      points: [...d.byHour]
        .sort((x, y) => y.orders - x.orders)
        .slice(0, 6)
        .map((h) => ({label: `${h.name}:00`, value: h.orders, display: num(h.orders, loc)})),
    },
    topPizza: {
      kind: 'bars',
      points: d.pizzas.slice(0, 6).map((p) => ({label: p.name, value: p.qty, display: num(p.qty, loc)})),
    },
    lowPizza: {
      kind: 'bars',
      points: [...d.pizzas]
        .sort((x, y) => x.qty - y.qty)
        .slice(0, 5)
        .map((p) => ({label: p.name, value: p.qty, display: num(p.qty, loc)})),
    },
    category: {
      kind: 'bars',
      points: d.categories.map((c) => ({
        label: c.name,
        value: c.qty,
        display: `${num(c.qty, loc)} · ${num(c.share, loc, 1)}${pct}`,
      })),
    },
    size: {
      kind: 'bars',
      points: d.sizes.map((s) => ({label: s.name, value: s.qty, display: `${num(s.qtyShare, loc, 1)}${pct}`})),
    },
    month: {
      kind: 'line',
      points: d.monthly.map((m) => ({
        label: monthShort(m.m, loc),
        value: Math.round(m.revenue),
        display: money(m.revenue, loc),
      })),
    },
    topThree: {
      kind: 'bars',
      points: a.topThree.map((p) => ({label: p.name, value: p.qty, display: num(p.qty, loc)})),
    },
    perPizza: {
      kind: 'kpi',
      value: money(a.revenuePerPizza, loc),
      label: pick({en: 'Revenue per pizza', ar: 'الإيراد لكل بيتزا'}, loc),
    },
    evening: {
      kind: 'bars',
      points: d.byHour
        .filter((h) => ['17', '18', '19', '20'].includes(h.name))
        .map((h) => ({label: `${h.name}:00`, value: h.orders, display: num(h.orders, loc)})),
    },
  };

  const questions = [
    {
      id: 'revenue',
      q: {en: 'How much revenue is in the file?', ar: 'كم إيراد الملف؟'},
      a: {
        en: `${iso(money(a.revenue.revenue, 'en'))} across ${iso(num(a.revenue.orders, 'en'))} orders in 2015.`,
        ar: `${iso(money(a.revenue.revenue, 'ar'))} عبر ${iso(num(a.revenue.orders, 'ar'))} طلبًا في ٢٠١٥.`,
      },
      sql: `SELECT SUM(total_price) AS revenue, COUNT(DISTINCT order_id) AS orders\nFROM pizza_sales;`,
    },
    {
      id: 'aov',
      q: {en: 'What does an order look like?', ar: 'كيف يبدو الطلب الواحد؟'},
      a: {
        en: `Average order is ${iso(money(a.aov.aov, 'en'))}, carrying ${iso(num(a.aov.perOrder, 'en', 2))} pizzas - ${iso(num(a.aov.pizzas, 'en'))} pizzas in total.`,
        ar: `متوسط الطلب ${iso(money(a.aov.aov, 'ar'))}، ويحمل ${iso(num(a.aov.perOrder, 'ar', 2))} بيتزا - ${iso(num(a.aov.pizzas, 'ar'))} بيتزا إجمالًا.`,
      },
      sql: `SELECT ROUND(SUM(total_price) / COUNT(DISTINCT order_id), 2) AS avg_order,\n       ROUND(SUM(quantity) * 1.0 / COUNT(DISTINCT order_id), 2) AS pizzas_per_order\nFROM pizza_sales;`,
    },
    {
      id: 'day',
      q: {en: 'Which day is busiest?', ar: 'أي يوم هو الأكثر ازدحامًا؟'},
      a: {
        en: `${iso(pick({en: a.day.name, ar: 'الجمعة'}, loc))} is the busiest day: ${iso(num(a.day.orders, 'en'))} orders and ${iso(money(a.day.revenue, 'en'))}.`,
        ar: `${iso(pick({en: a.day.name, ar: 'الجمعة'}, loc))} هو اليوم الأكثر ازدحامًا: ${iso(num(a.day.orders, 'ar'))} طلبًا و${iso(money(a.day.revenue, 'ar'))}.`,
      },
      sql: `SELECT TO_CHAR(order_date, 'Day') AS day, COUNT(DISTINCT order_id) AS orders\nFROM pizza_sales\nGROUP BY 1\nORDER BY orders DESC\nLIMIT 1;`,
    },
    {
      id: 'hours',
      q: {en: 'When do orders peak?', ar: 'متى تبلغ الطلبات ذروتها؟'},
      a: {
        en: `Lunch is the peak: ${iso(`${String(a.hours.first).padStart(2, '0')}:00`)} takes ${iso(num(a.hours.firstOrders, 'en'))} orders and ${iso(`${String(a.hours.second).padStart(2, '0')}:00`)} takes ${iso(num(a.hours.secondOrders, 'en'))}.`,
        ar: `الغداء هو الذروة: ${iso(`${String(a.hours.first).padStart(2, '0')}:00`)} يستحوذ على ${iso(num(a.hours.firstOrders, 'ar'))} طلب، و${iso(`${String(a.hours.second).padStart(2, '0')}:00`)} على ${iso(num(a.hours.secondOrders, 'ar'))}.`,
      },
      sql: `SELECT EXTRACT(HOUR FROM order_time) AS hr, COUNT(DISTINCT order_id) AS orders\nFROM pizza_sales\nGROUP BY 1\nORDER BY orders DESC\nLIMIT 2;`,
    },
    {
      id: 'topPizza',
      q: {en: 'What is the best seller?', ar: 'ما المنتج الأكثر مبيعًا؟'},
      a: {
        en: `${iso(a.topPizza.name)} leads with ${iso(num(a.topPizza.qty, 'en'))} pizzas sold.`,
        ar: `${iso(a.topPizza.name)} في المقدمة بـ${iso(num(a.topPizza.qty, 'ar'))} بيتزا.`,
      },
      sql: `SELECT pizza_name, SUM(quantity) AS sold\nFROM pizza_sales\nGROUP BY 1\nORDER BY sold DESC\nLIMIT 1;`,
    },
    {
      id: 'lowPizza',
      q: {en: 'What is the worst seller?', ar: 'ما الأقل مبيعًا؟'},
      a: {
        en: `${iso(a.lowPizza.name)} sits at the bottom with ${iso(num(a.lowPizza.qty, 'en'))} - a fifth of the leader.`,
        ar: `${iso(a.lowPizza.name)} في القاع بـ${iso(num(a.lowPizza.qty, 'ar'))}، أي خُمس المتصدر.`,
      },
      sql: `SELECT pizza_name, SUM(quantity) AS sold\nFROM pizza_sales\nGROUP BY 1\nORDER BY sold ASC\nLIMIT 1;`,
    },
    {
      id: 'category',
      q: {en: 'Which category leads?', ar: 'أي فئة في المقدمة؟'},
      a: {
        en: `${iso(a.category.name)} pizzas are ${iso(num(a.category.qty, 'en'))}, ${iso(num(a.category.share, 'en', 1))}% of all pizzas sold.`,
        ar: `بيتزا ${iso(pick({en: a.category.name, ar: 'كلاسيك'}, loc))}: ${iso(num(a.category.qty, 'ar'))}، أي ${iso(num(a.category.share, 'ar', 1))}٪ من كل المبيعات.`,
      },
      sql: `SELECT pizza_category, SUM(quantity) AS sold\nFROM pizza_sales\nGROUP BY 1\nORDER BY sold DESC\nLIMIT 1;`,
    },
    {
      id: 'size',
      q: {en: 'What size dominates?', ar: 'أي حجم يسيطر؟'},
      a: {
        en: `Large is ${iso(num(a.size.qtyShare, 'en', 1))}% of pizzas sold but ${iso(num(a.size.revShare, 'en', 1))}% of revenue - the mix earns more than it counts.`,
        ar: `الحجم الكبير ${iso(num(a.size.qtyShare, 'ar', 1))}٪ من البيتزا المباعة لكنه ${iso(num(a.size.revShare, 'ar', 1))}٪ من الإيراد.`,
      },
      sql: `SELECT pizza_size,\n       ROUND(100.0 * SUM(quantity) / (SELECT SUM(quantity) FROM pizza_sales), 1) AS qty_share,\n       ROUND(100.0 * SUM(total_price) / (SELECT SUM(total_price) FROM pizza_sales), 1) AS revenue_share\nFROM pizza_sales\nGROUP BY 1\nORDER BY qty_share DESC;`,
    },
    {
      id: 'month',
      q: {en: 'Which month is strongest?', ar: 'أي شهر هو الأقوى؟'},
      a: {
        en: `${iso(monthShort(a.month.label, 'en'))} is the best month: ${iso(money(a.month.revenue, 'en'))} from ${iso(num(a.month.orders, 'en'))} orders.`,
        ar: `${iso(monthShort(a.month.label, 'ar'))} هو أفضل شهر: ${iso(money(a.month.revenue, 'ar'))} من ${iso(num(a.month.orders, 'ar'))} طلبًا.`,
      },
      sql: `SELECT DATE_TRUNC('month', order_date) AS m, SUM(total_price) AS revenue\nFROM pizza_sales\nGROUP BY 1\nORDER BY revenue DESC\nLIMIT 1;`,
    },
    {
      id: 'topThree',
      q: {en: 'What are the top three?', ar: 'ما أفضل ثلاثة منتجات؟'},
      a: {
        en: `${iso(a.topThree[0].name)} (${iso(num(a.topThree[0].qty, 'en'))}), ${iso(a.topThree[1].name)} (${iso(num(a.topThree[1].qty, 'en'))}) and ${iso(a.topThree[2].name)} (${iso(num(a.topThree[2].qty, 'en'))}) - three pizzas, ${iso(num((a.topThree[0].qty / a.aov.pizzas) * 100 + 0, 'en', 1))}% of volume for the leader.`,
        ar: `${iso(a.topThree[0].name)} (${iso(num(a.topThree[0].qty, 'ar'))}) و${iso(a.topThree[1].name)} (${iso(num(a.topThree[1].qty, 'ar'))}) و${iso(a.topThree[2].name)} (${iso(num(a.topThree[2].qty, 'ar'))}).`,
      },
      sql: `SELECT pizza_name, SUM(quantity) AS sold\nFROM pizza_sales\nGROUP BY 1\nORDER BY sold DESC\nLIMIT 3;`,
    },
    {
      id: 'perPizza',
      q: {en: 'What does one pizza earn?', ar: 'كم تحقّق البيتزا الواحدة؟'},
      a: {
        en: `Revenue per pizza sold is ${iso(money(a.revenuePerPizza, 'en'))} across the menu.`,
        ar: `الإيراد لكل بيتزا مباعة ${iso(money(a.revenuePerPizza, 'ar'))} على مستوى القائمة.`,
      },
      sql: `SELECT ROUND(SUM(total_price) / SUM(quantity), 2) AS revenue_per_pizza\nFROM pizza_sales;`,
    },
    {
      id: 'evening',
      q: {en: 'How strong is the evening?', ar: 'كم قوة المساء؟'},
      a: {
        en: `The 17:00-20:00 window carries ${iso(num(d.byHour.filter((h) => Number(h.name) >= 17 && Number(h.name) <= 20).reduce((s, h) => s + h.orders, 0), 'en'))} orders, close behind the lunch peak.`,
        ar: `نافذة ١٧:٠٠-٢٠:٠٠ تحمل ${iso(num(d.byHour.filter((h) => Number(h.name) >= 17 && Number(h.name) <= 20).reduce((s, h) => s + h.orders, 0), 'ar'))} طلبًا، قريبًا من ذروة الغداء.`,
      },
      sql: `SELECT EXTRACT(HOUR FROM order_time) AS hr, COUNT(DISTINCT order_id) AS orders\nFROM pizza_sales\nWHERE EXTRACT(HOUR FROM order_time) BETWEEN 17 AND 20\nGROUP BY 1\nORDER BY 1;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the pizza data', ar: 'اسأل بيانات البيتزا'}, loc),
    intro: pick(
      {
        en: '48,620 order lines across 21,350 orders in 2015, summarised at build time. Only group totals are published: no order rows, no order identifiers.',
        ar: '٤٨٬٦٢٠ سطر طلب عبر ٢١٬٣٥٠ طلبًا في ٢٠١٥، مُلخّصة وقت البناء. لا تُنشر إلا الإجماليات: بلا صفوف طلبات ولا معرّفات.',
      },
      loc
    ),
    meta: pick({en: '21,350 orders · 32 pizzas · 4 categories · 2015', ar: '٢١٬٣٥٠ طلبًا · ٣٢ بيتزا · ٤ فئات · ٢٠١٥'}, loc),
    kpis: [
      {value: money(d.totals.revenue, loc), label: pick({en: 'Revenue', ar: 'الإيراد'}, loc)},
      {value: num(d.totals.orders, loc), label: pick({en: 'Orders', ar: 'طلب'}, loc)},
      {value: money(d.totals.aov, loc), label: pick({en: 'Average order', ar: 'متوسط الطلب'}, loc)},
      {value: num(d.totals.pizzas, loc), label: pick({en: 'Pizzas sold', ar: 'بيتزا مباعة'}, loc)},
    ],
    trend: {
      title: pick({en: 'Monthly revenue', ar: 'الإيراد الشهري'}, loc),
      caption: pick({en: 'revenue', ar: 'إيراد'}, loc),
      points: d.monthly.map((m) => ({label: monthShort(m.m, loc), value: Math.round(m.revenue)})),
    },
    charts: [
      {
        title: pick({en: 'Orders by day', ar: 'الطلبات حسب اليوم'}, loc),
        items: d.byDay.map((x, i) => ({
          name: pick({en: DAYS_EN[i], ar: DAYS_AR[i]}, loc),
          value: x.orders,
          label: num(x.orders, loc),
        })),
      },
      {
        title: pick({en: 'Orders by hour', ar: 'الطلبات حسب الساعة'}, loc),
        items: d.byHour.map((h) => ({name: `${h.name}:00`, value: h.orders, label: num(h.orders, loc)})),
      },
      {
        title: pick({en: 'Revenue by category', ar: 'الإيراد حسب الفئة'}, loc),
        items: d.categories.map((c) => ({name: c.name, value: c.revenue, label: money(c.revenue, loc)})),
      },
      {
        title: pick({en: 'Revenue by size', ar: 'الإيراد حسب الحجم'}, loc),
        items: d.sizes.map((s) => ({name: s.name, value: s.revenue, label: `${money(s.revenue, loc)} · ${num(s.revShare, loc, 1)}%`})),
      },
      {
        title: pick({en: 'Top sellers', ar: 'الأكثر مبيعًا'}, loc),
        items: d.pizzas.slice(0, 8).map((p) => ({name: p.name, value: p.qty, label: num(p.qty, loc)})),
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
        en: 'Data: Pizza Sales dataset by Ahmed Mohamed Ibrahim (Kaggle). Aggregates computed at build time.',
        ar: 'البيانات: مجموعة Pizza Sales لأحمد محمد إبراهيم (Kaggle). الإجماليات محسوبة وقت البناء.',
      },
      loc
    ),
  };
}
