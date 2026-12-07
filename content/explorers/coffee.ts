import type {ExplorerModel} from '@/components/project-explorer';
import type {AnswerChartModel} from '@/components/answer-chart';
import data from '@/content/coffee-aggregates.json';

type Loc = 'en' | 'ar';
type T = {en: string; ar: string};

const num = (v: number, loc: Loc, d = 0) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);

const money = (v: number, loc: Loc) => {
  if (v >= 1e3) return loc === 'ar' ? `${num(v / 1e3, loc, 1)} ألف دولار` : `$${num(v / 1e3, loc, 1)}K`;
  return loc === 'ar' ? `${num(v, loc, 2)} دولار` : `$${num(v, loc, 2)}`;
};

const yearNum = (y: number, loc: Loc) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {useGrouping: false, maximumFractionDigits: 0}).format(y);

const pick = (t: T, loc: Loc) => t[loc];
const iso = (s: string) => `\u2068${s}\u2069`;

const COUNTRY_AR: Record<string, string> = {
  'United States': 'الولايات المتحدة',
  Ireland: 'أيرلندا',
  'United Kingdom': 'المملكة المتحدة',
};
const TYPE_AR: Record<string, string> = {
  Arabica: 'أرابيكا',
  Excelsa: 'إكسلسا',
  Libriac: 'ليبريكا',
  Robusta: 'روبوستا',
};
// The workbook labels the light roast "Large"; its product codes use L for the roast and
// the other two levels are Medium and Dark, so it is shown here as Light and flagged in the credit.
const ROAST_AR: Record<string, string> = {Large: 'فاتح', Medium: 'متوسط', Dark: 'غامق'};
const ROAST_EN: Record<string, string> = {Large: 'Light', Medium: 'Medium', Dark: 'Dark'};
const MONTH_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const sizeLabel = (name: string, loc: Loc) => {
  const v = Number(name);
  const kg = loc === 'ar' ? `${num(v, loc, v % 1 ? 1 : 0)} كجم` : `${num(v, loc, v % 1 ? 1 : 0)} kg`;
  return kg;
};

export function coffeeModel(loc: Loc): ExplorerModel {
  const d = data;
  const t = d.totals;
  const pct = pick({en: '%', ar: '٪'}, loc);
  const pc = (v: number) => `${num(v, loc, 1)}${pct}`;

  const country = d.country.map((c) => ({...c, label: pick({en: c.name, ar: COUNTRY_AR[c.name] ?? c.name}, loc), aov: c.sales / Math.max(1, c.orders)}));
  const year = d.year.map((y) => ({...y, label: yearNum(Number(y.name), loc)}));
  const month = d.month.map((m) => ({...m, label: pick({en: m.name, ar: MONTH_AR[m.month - 1]}, loc)}));
  const type = d.coffeeType.map((c) => ({...c, label: pick({en: c.name, ar: TYPE_AR[c.name] ?? c.name}, loc)}));
  const roast = [...d.roast]
    .map((r) => ({...r, label: pick({en: ROAST_EN[r.name] ?? r.name, ar: ROAST_AR[r.name] ?? r.name}, loc)}))
    .sort((a, b) => b.sales - a.sales);
  const size = d.size.map((s) => ({...s, label: sizeLabel(s.name, loc)}));

  const best = month.reduce((a, b) => (b.sales > a.sales ? b : a), month[0]);
  const worst = month.reduce((a, b) => (b.sales < a.sales ? b : a), month[0]);
  const yoy = (i: number) => (d.year[i - 1] ? 100 * (d.year[i].sales / d.year[i - 1].sales - 1) : 0);
  const loy = d.loyalty['Yes'];
  const nonLoy = d.loyalty['No'];
  const small = size[0];
  const bulk = size[size.length - 1];

  const bars = (pts: {label: string; value: number; display?: string}[], caption?: string): AnswerChartModel => ({
    kind: 'bars',
    points: pts,
    caption,
  });

  const charts: Record<string, AnswerChartModel> = {
    total: {
      kind: 'kpi',
      value: money(t.sales, loc),
      label: pick({en: 'in coffee sales, 2019-2022', ar: 'مبيعات قهوة، ٢٠١٩-٢٠٢٢'}, loc),
      caption: `${num(t.orders, loc)} ${pick({en: 'orders across', ar: 'طلبًا عبر'}, loc)} ${num(t.years.length, loc)} ${pick({en: 'years', ar: 'سنوات'}, loc)}`,
    },
    country: bars(country.map((c) => ({label: c.label, value: c.sales, display: money(c.sales, loc)}))),
    year: bars(year.map((y) => ({label: y.label, value: y.sales, display: money(y.sales, loc)}))),
    month: {
      kind: 'line',
      points: month.map((m) => ({label: m.label, value: m.sales, display: money(m.sales, loc)})),
    },
    type: bars(type.map((c) => ({label: c.label, value: c.sales, display: `${money(c.sales, loc)} · ${pc(c.share)}`}))),
    roast: bars(roast.map((r) => ({label: r.label, value: r.sales, display: `${money(r.sales, loc)} · ${pc(r.share)}`}))),
    size: bars(size.map((s) => ({label: s.label, value: s.sales, display: `${money(s.sales, loc)} · ${pc(s.share)}`}))),
    per100g: bars(size.map((s) => ({label: s.label, value: s.per100g, display: loc === 'ar' ? `${num(s.per100g, loc, 2)} دولار` : `$${num(s.per100g, loc, 2)}`}))),
    loyalty: bars([
      {label: pick({en: 'Loyalty card', ar: 'بطاقة ولاء'}, loc), value: loy.share, display: `${pc(loy.share)} · ${money(loy.sales, loc)}`},
      {label: pick({en: 'No card', ar: 'بدون بطاقة'}, loc), value: nonLoy.share, display: `${pc(nonLoy.share)} · ${money(nonLoy.sales, loc)}`},
    ]),
    aov: {
      kind: 'kpi',
      value: money(t.aov, loc),
      label: pick({en: 'average order value', ar: 'متوسط قيمة الطلب'}, loc),
      caption: `${pick({en: 'largest single order', ar: 'أكبر طلب واحد'}, loc)} ${iso(money(t.biggestOrder, loc))}`,
    },
    countryAov: bars(
      [...country]
        .sort((a, b) => b.aov - a.aov)
        .map((c) => ({label: c.label, value: c.aov, display: money(c.aov, loc)}))
    ),
    profit: {
      kind: 'kpi',
      value: money(t.profit, loc),
      label: pick({en: 'gross profit in his product table', ar: 'ربح إجمالي من جدول منتجاته'}, loc),
      caption: `${pc(t.profitMargin)} ${pick({en: 'margin on sales', ar: 'هامش على المبيعات'}, loc)}`,
    },
  };

  const questions = [
    {
      id: 'total',
      q: {en: 'How much did the shop sell in total?', ar: 'كم باع المتجر إجمالًا؟'},
      a: {
        en: `${iso(money(t.sales, 'en'))} across ${iso(num(t.orders, 'en'))} orders and ${iso(num(t.units, 'en'))} units of coffee, from ${iso(yearNum(t.firstYear, 'en'))} to ${iso(yearNum(t.lastYear, 'en'))}. ${iso(num(t.customers, 'en'))} customers placed them, so most bought once.`,
        ar: `${iso(money(t.sales, 'ar'))} عبر ${iso(num(t.orders, 'ar'))} طلبًا و${iso(num(t.units, 'ar'))} وحدة قهوة، من ${iso(yearNum(t.firstYear, 'ar'))} إلى ${iso(yearNum(t.lastYear, 'ar'))}. ${iso(num(t.customers, 'ar'))} عميلًا قاموا بها، أي أن معظمهم اشترى مرة واحدة.`,
      },
      sql: `SELECT ROUND(SUM(sales), 2) AS total_sales,\n       COUNT(DISTINCT order_id) AS orders,\n       SUM(quantity) AS units\nFROM orders;`,
    },
    {
      id: 'country',
      q: {en: 'Which country carries the business?', ar: 'أي دولة تحمل العبء الأكبر؟'},
      a: {
        en: `The United States, by a distance: ${iso(pc(country[0].share))} of sales (${iso(money(country[0].sales, 'en'))}) on ${iso(num(country[0].orders, 'en'))} orders. Ireland follows at ${iso(pc(country[1].share))} and the United Kingdom at ${iso(pc(country[2].share))}.`,
        ar: `الولايات المتحدة بفارق كبير: ${iso(pc(country[0].share))} من المبيعات (${iso(money(country[0].sales, 'ar'))}) على ${iso(num(country[0].orders, 'ar'))} طلبًا. ثم أيرلندا ${iso(pc(country[1].share))} والمملكة المتحدة ${iso(pc(country[2].share))}.`,
      },
      sql: `SELECT country,\n       ROUND(SUM(sales), 2) AS sales,\n       COUNT(DISTINCT order_id) AS orders\nFROM orders\nGROUP BY 1\nORDER BY sales DESC;`,
    },
    {
      id: 'year',
      q: {en: 'Is the shop growing?', ar: 'هل ينمو المتجر؟'},
      a: {
        en: `It grew three years running: ${iso(money(d.year[0].sales, 'en'))} in ${iso(yearNum(2019, 'en'))}, then ${iso(pc(yoy(1)))} in 2020 and ${iso(pc(yoy(2)))} in 2021 to ${iso(money(d.year[2].sales, 'en'))}. 2022 shows ${iso(money(d.year[3].sales, 'en'))} but the file stops early in that year, so it is not a decline.`,
        ar: `نما ثلاثة أعوام متتالية: ${iso(money(d.year[0].sales, 'ar'))} في ${iso(yearNum(2019, 'ar'))}، ثم ${iso(pc(yoy(1)))} في ٢٠٢٠ و${iso(pc(yoy(2)))} في ٢٠٢١ ليصل إلى ${iso(money(d.year[2].sales, 'ar'))}. أما ٢٠٢٢ فيظهر ${iso(money(d.year[3].sales, 'ar'))} لكن الملف يتوقف مبكرًا في ذلك العام، فليس تراجعًا.`,
      },
      sql: `SELECT YEAR(order_date) AS year,\n       ROUND(SUM(sales), 2) AS sales\nFROM orders\nGROUP BY 1\nORDER BY 1;`,
    },
    {
      id: 'month',
      q: {en: 'Which month sells most?', ar: 'أي شهر يبيع أكثر؟'},
      a: {
        en: `${iso(best.label)} is the strongest month across the four years at ${iso(money(best.sales, 'en'))}, and ${iso(worst.label)} the weakest at ${iso(money(worst.sales, 'en'))} - under half. The shape is spiky rather than seasonal: sales jump in June and October and fall away in August.`,
        ar: `${iso(best.label)} أقوى شهر عبر الأعوام الأربعة بـ${iso(money(best.sales, 'ar'))}، و${iso(worst.label)} الأضعف بـ${iso(money(worst.sales, 'ar'))} - أقل من النصف. النمط متذبذب لا موسمي: ترتفع المبيعات في يونيو وأكتوبر وتتراجع في أغسطس.`,
      },
      sql: `SELECT MONTH(order_date) AS month,\n       ROUND(SUM(sales), 2) AS sales\nFROM orders\nGROUP BY 1\nORDER BY 2 DESC;`,
    },
    {
      id: 'type',
      q: {en: 'Which coffee sells most?', ar: 'أي نوع قهوة يبيع أكثر؟'},
      a: {
        en: `The four types are almost level: ${iso(type[0].label)} leads at ${iso(pc(type[0].share))} (${iso(money(type[0].sales, 'en'))}), ${iso(type[1].label)} is second at ${iso(pc(type[1].share))}, and ${iso(type[3].label)} trails at ${iso(pc(type[3].share))}. No single type carries the shop, so stock can follow margin instead of volume.`,
        ar: `الأنواع الأربعة متقاربة جدًا: ${iso(type[0].label)} في المقدمة بـ${iso(pc(type[0].share))} (${iso(money(type[0].sales, 'ar'))})، ثم ${iso(type[1].label)} بـ${iso(pc(type[1].share))}، و${iso(type[3].label)} الأخير بـ${iso(pc(type[3].share))}. لا نوع واحد يحمل المتجر، فيمكن بناء المخزون على الهامش لا على الكمية.`,
      },
      sql: `SELECT coffee_type_name,\n       ROUND(SUM(sales), 2) AS sales,\n       SUM(quantity) AS units\nFROM orders\nGROUP BY 1\nORDER BY sales DESC;`,
    },
    {
      id: 'roast',
      q: {en: 'Which roast wins?', ar: 'أي درجة تحميص تتفوق؟'},
      a: {
        en: `Light roast leads at ${iso(pc(roast[0].share))} (${iso(money(roast[0].sales, 'en'))}), then medium at ${iso(pc(roast[1].share))} and dark at ${iso(pc(roast[2].share))}. One caveat: the workbook labels light roast "Large", a size word; its product codes use L for the roast beside M and D, so it is shown here as light.`,
        ar: `التحميص الفاتح في المقدمة بـ${iso(pc(roast[0].share))} (${iso(money(roast[0].sales, 'ar'))})، ثم المتوسط ${iso(pc(roast[1].share))} والغامق ${iso(pc(roast[2].share))}. ملاحظة: الملف يسمّي التحميص الفاتح "Large" وهي كلمة حجم؛ أكواد منتجاته تستخدم L للتحميص بجانب M وD، لذا يظهر هنا فاتحًا.`,
      },
      sql: `SELECT roast_type_name,\n       ROUND(SUM(sales), 2) AS sales,\n       SUM(quantity) AS units\nFROM orders\nGROUP BY 1\nORDER BY sales DESC;`,
    },
    {
      id: 'size',
      q: {en: 'Which bag size sells most?', ar: 'أي حجم كيس يبيع أكثر؟'},
      a: {
        en: `The 2.5 kg bag takes ${iso(pc(bulk.share))} of sales (${iso(money(bulk.sales, 'en'))}) and the 0.2 kg bag only ${iso(pc(small.share))}. Big bags are the business, which matters when the per-kilo price falls the other way.`,
        ar: `كيس ٢٫٥ كجم يستحوذ على ${iso(pc(bulk.share))} من المبيعات (${iso(money(bulk.sales, 'ar'))})، وكيس ٠٫٢ كجم على ${iso(pc(small.share))} فقط. الأحجام الكبيرة هي العمل نفسه، وهذا مهم لأن سعر الكيلو يتحرك في الاتجاه المعاكس.`,
      },
      sql: `SELECT size,\n       ROUND(SUM(sales), 2) AS sales,\n       SUM(quantity) AS units\nFROM orders\nGROUP BY 1\nORDER BY size;`,
    },
    {
      id: 'per100g',
      q: {en: 'What does the customer pay per 100g?', ar: 'كم يدفع العميل لكل ١٠٠ جرام؟'},
      a: {
        en: `It falls with size: ${iso(loc === 'ar' ? `${num(small.per100g, 'ar', 2)} دولار` : `$${num(small.per100g, 'en', 2)}`)} per 100g in the 0.2 kg bag against ${iso(loc === 'ar' ? `${num(bulk.per100g, 'ar', 2)} دولار` : `$${num(bulk.per100g, 'en', 2)}`)} in the 2.5 kg one - about ${iso(pc(100 * (1 - bulk.per100g / small.per100g)))} cheaper. The bulk discount is real and worth stating on the shelf.`,
        ar: `ينخفض مع الحجم: ${iso(loc === 'ar' ? `${num(small.per100g, 'ar', 2)} دولار` : `$${num(small.per100g, 'en', 2)}`)} لكل ١٠٠ جرام في كيس ٠٫٢ كجم مقابل ${iso(loc === 'ar' ? `${num(bulk.per100g, 'ar', 2)} دولار` : `$${num(bulk.per100g, 'en', 2)}`)} في كيس ٢٫٥ كجم - أرخص بنحو ${iso(pc(100 * (1 - bulk.per100g / small.per100g)))}. خصم الكمية حقيقي ويستحق إظهاره على الرف.`,
      },
      sql: `SELECT o.size,\n       ROUND(AVG(p.price_per_100g), 2) AS price_per_100g\nFROM orders o\nJOIN products p ON p.product_id = o.product_id\nGROUP BY 1\nORDER BY o.size;`,
    },
    {
      id: 'loyalty',
      q: {en: 'Do loyalty cards pay off?', ar: 'هل بطاقات الولاء مجدية؟'},
      a: {
        en: `Card holders placed ${iso(num(loy.orders, 'en'))} of ${iso(num(t.orders, 'en'))} orders and ${iso(pc(loy.share))} of sales, but their average order is ${iso(money(loy.aov, 'en'))} against ${iso(money(nonLoy.aov, 'en'))} without a card. The card buys frequency, not basket size.`,
        ar: `حاملو البطاقة قاموا بـ${iso(num(loy.orders, 'ar'))} من ${iso(num(t.orders, 'ar'))} طلبًا و${iso(pc(loy.share))} من المبيعات، لكن متوسط طلبهم ${iso(money(loy.aov, 'ar'))} مقابل ${iso(money(nonLoy.aov, 'ar'))} بدون بطاقة. البطاقة تشتري التكرار لا حجم السلة.`,
      },
      sql: `SELECT loyalty_card,\n       ROUND(SUM(sales), 2) AS sales,\n       COUNT(DISTINCT order_id) AS orders,\n       ROUND(SUM(sales) / COUNT(DISTINCT order_id), 2) AS aov\nFROM orders\nGROUP BY 1;`,
    },
    {
      id: 'aov',
      q: {en: 'What is an average order worth?', ar: 'كم قيمة الطلب المتوسط؟'},
      a: {
        en: `${iso(money(t.aov, 'en'))}, with the largest single order at ${iso(money(t.biggestOrder, 'en'))} - ${iso(num(t.biggestOrder / t.aov, 'en', 1))} times the average. Orders cluster tightly, so revenue comes from order count, not from big baskets.`,
        ar: `${iso(money(t.aov, 'ar'))}، وأكبر طلب واحد ${iso(money(t.biggestOrder, 'ar'))} - أي ${iso(num(t.biggestOrder / t.aov, 'ar', 1))} أضعاف المتوسط. الطلبات متقاربة جدًا، فالإيراد يأتي من عدد الطلبات لا من سلال كبيرة.`,
      },
      sql: `SELECT ROUND(SUM(sales) / COUNT(DISTINCT order_id), 2) AS aov,\n       ROUND(MAX(sales), 2) AS biggest_line\nFROM orders;`,
    },
    {
      id: 'countryAov',
      q: {en: 'Which country spends most per order?', ar: 'أي دولة تصرف أكثر لكل طلب؟'},
      a: {
        en: `${iso(country[0].label)} has the highest average order at ${iso(money(country[0].aov, 'en'))}, ahead of ${iso(country[2].label)} at ${iso(money(country[2].aov, 'en'))} and ${iso(country[1].label)} at ${iso(money(country[1].aov, 'en'))}. The gap is small, so no market needs a different price list.`,
        ar: `${iso(country[0].label)} لديها أعلى متوسط طلب ${iso(money(country[0].aov, 'ar'))}، ثم ${iso(country[2].label)} ${iso(money(country[2].aov, 'ar'))} و${iso(country[1].label)} ${iso(money(country[1].aov, 'ar'))}. الفارق صغير، فلا يحتاج أي سوق قائمة أسعار مختلفة.`,
      },
      sql: `SELECT country,\n       ROUND(SUM(sales) / COUNT(DISTINCT order_id), 2) AS aov\nFROM orders\nGROUP BY 1\nORDER BY aov DESC;`,
    },
    {
      id: 'profit',
      q: {en: 'What is the gross profit?', ar: 'كم الربح الإجمالي؟'},
      a: {
        en: `${iso(money(t.profit, 'en'))} at a ${iso(pc(t.profitMargin))} margin, from the unit profit in his product table multiplied by quantity sold. ${iso(type[0].label)} contributes the most profit (${iso(money(type[0].profit, 'en'))}) even though it is only just ahead on sales.`,
        ar: `${iso(money(t.profit, 'ar'))} بهامش ${iso(pc(t.profitMargin))}، محسوبًا من ربح الوحدة في جدول منتجاته مضروبًا في الكمية المباعة. ${iso(type[0].label)} يساهم بأكبر ربح (${iso(money(type[0].profit, 'ar'))}) رغم أنه متقدم بفارق ضئيل في المبيعات.`,
      },
      sql: `SELECT o.coffee_type_name,\n       ROUND(SUM(o.quantity * p.profit), 2) AS gross_profit\nFROM orders o\nJOIN products p ON p.product_id = o.product_id\nGROUP BY 1\nORDER BY gross_profit DESC;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the coffee data', ar: 'اسأل بيانات القهوة'}, loc),
    intro: pick(
      {
        en: '794 order lines from his coffee sales workbook: four years, three countries, four coffee types and three roasts. Summarised at build time; only group totals are published, no customer name, email, phone or address.',
        ar: '٧٩٤ سطر طلب من ملف مبيعات القهوة: أربع سنوات وثلاث دول وأربعة أنواع قهوة وثلاث درجات تحميص. مُلخّصة وقت البناء؛ تُنشر الإجماليات فقط، بلا اسم عميل أو بريد أو هاتف أو عنوان.',
      },
      loc
    ),
    meta: pick(
      {en: '794 order lines · 758 orders · 2019-2022 · $34.8K sales', ar: `٧٩٤ سطر طلب · ٧٥٨ طلبًا · ${iso('٢٠١٩-٢٠٢٢')} · ٣٤٫٨ ألف دولار مبيعات`},
      loc
    ),
    sqlLabel: pick({en: 'Query', ar: 'الاستعلام'}, loc),
    kpis: [
      {value: money(t.sales, loc), label: pick({en: 'Total sales', ar: 'إجمالي المبيعات'}, loc)},
      {value: num(t.orders, loc), label: pick({en: 'Orders', ar: 'الطلبات'}, loc)},
      {value: num(t.units, loc), label: pick({en: 'Units sold', ar: 'الوحدات المباعة'}, loc)},
      {value: money(t.aov, loc), label: pick({en: 'Avg order value', ar: 'متوسط قيمة الطلب'}, loc)},
    ],
    charts: [
      {title: pick({en: 'Sales by country', ar: 'المبيعات حسب الدولة'}, loc), items: [...country].sort((a, b) => b.sales - a.sales).map((c) => ({name: c.label, value: c.sales, label: money(c.sales, loc)}))},
      {title: pick({en: 'Sales by year', ar: 'المبيعات حسب السنة'}, loc), items: [...year].sort((a, b) => b.sales - a.sales).map((y) => ({name: y.label, value: y.sales, label: money(y.sales, loc)}))},
      {title: pick({en: 'Sales by coffee type', ar: 'المبيعات حسب نوع القهوة'}, loc), items: [...type].sort((a, b) => b.sales - a.sales).map((c) => ({name: c.label, value: c.sales, label: pc(c.share)}))},
      {title: pick({en: 'Sales by roast', ar: 'المبيعات حسب التحميص'}, loc), items: roast.map((r) => ({name: r.label, value: r.sales, label: pc(r.share)}))},
      {title: pick({en: 'Sales by bag size', ar: 'المبيعات حسب حجم الكيس'}, loc), items: [...size].sort((a, b) => b.sales - a.sales).map((s) => ({name: s.label, value: s.sales, label: pc(s.share)}))},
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
        en: 'Data: Coffee Sales Dashboard by Ahmed Mohamed Ibrahim (Kaggle). Figures computed at build time from his 794 order lines. The workbook records light roast under the label "Large"; it is shown as Light here, with his figures otherwise unchanged.',
        ar: 'البيانات: Coffee Sales Dashboard لأحمد محمد إبراهيم (Kaggle). الأرقام محسوبة وقت البناء من ٧٩٤ سطر طلب. يسجّل الملف التحميص الفاتح تحت وسم "Large"، ويُعرض هنا فاتحًا مع بقاء أرقامه كما هي.',
      },
      loc
    ),
  };
}
