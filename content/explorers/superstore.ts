import type {ExplorerModel} from '@/components/project-explorer';
import type {AnswerChartModel} from '@/components/answer-chart';
import data from '@/content/superstore-aggregates.json';

type Loc = 'en' | 'ar';
type T = {en: string; ar: string};

const num = (v: number, loc: Loc, d = 0) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);

const money = (v: number, loc: Loc) => {
  const a = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (a >= 1e6) return loc === 'ar' ? `${sign}${num(a / 1e6, loc, 2)} مليون دولار` : `${sign}$${num(a / 1e6, loc, 2)}M`;
  if (a >= 1e3) return loc === 'ar' ? `${sign}${num(a / 1e3, loc, 1)} ألف دولار` : `${sign}$${num(a / 1e3, loc, 1)}K`;
  return loc === 'ar' ? `${sign}${num(a, loc, 0)} دولار` : `${sign}$${num(a, loc, 0)}`;
};

const yearNum = (y: number, loc: Loc) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {useGrouping: false, maximumFractionDigits: 0}).format(y);

const pick = (t: T, loc: Loc) => t[loc];
const iso = (s: string) => `\u2068${s}\u2069`;

const CAT_AR: Record<string, string> = {Technology: 'التقنية', Furniture: 'الأثاث', 'Office Supplies': 'المستلزمات المكتبية'};
const REGION_AR: Record<string, string> = {West: 'الغرب', East: 'الشرق', Central: 'الوسط', South: 'الجنوب'};
const SEG_AR: Record<string, string> = {Consumer: 'أفراد', Corporate: 'شركات', 'Home Office': 'مكتب منزلي'};
const SHIP_AR: Record<string, string> = {
  'Standard Class': 'قياسي',
  'Second Class': 'الدرجة الثانية',
  'First Class': 'الدرجة الأولى',
  'Same Day': 'نفس اليوم',
};
const SUB_AR: Record<string, string> = {
  Tables: 'الطاولات',
  Bookcases: 'خزائن الكتب',
  Supplies: 'المستلزمات',
  Fasteners: 'المثبتات',
  Copiers: 'آلات التصوير',
  Phones: 'الهواتف',
  Accessories: 'الملحقات',
  Paper: 'الورق',
  Chairs: 'الكراسي',
  Storage: 'التخزين',
  Binders: 'الملفات',
  Appliances: 'الأجهزة',
  Art: 'الفنون',
  Labels: 'الملصقات',
};
const STATE_AR: Record<string, string> = {
  California: 'كاليفورنيا',
  'New York': 'نيويورك',
  Texas: 'تكساس',
  Washington: 'واشنطن',
  Pennsylvania: 'بنسلفانيا',
  Florida: 'فلوريدا',
  Illinois: 'إلينوي',
  Ohio: 'أوهايو',
  Michigan: 'ميشيغان',
  Virginia: 'فرجينيا',
};
const MONTH_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function superstoreModel(loc: Loc): ExplorerModel {
  const d = data;
  const t = d.totals;
  const pct = pick({en: '%', ar: '٪'}, loc);
  const pc = (v: number) => `${num(v, loc, 1)}${pct}`;

  const cat = d.category.map((c) => ({...c, label: pick({en: c.name, ar: CAT_AR[c.name] ?? c.name}, loc)}));
  const region = d.region.map((r) => ({...r, label: pick({en: r.name, ar: REGION_AR[r.name] ?? r.name}, loc)}));
  const segment = d.segment.map((s) => ({...s, label: pick({en: s.name, ar: SEG_AR[s.name] ?? s.name}, loc)}));
  const ship = d.shipMode.map((s) => ({...s, label: pick({en: s.name, ar: SHIP_AR[s.name] ?? s.name}, loc)}));
  const month = d.month.map((m) => ({...m, label: pick({en: m.name, ar: MONTH_AR[m.month - 1]}, loc)}));
  const year = d.year.map((y) => ({...y, label: yearNum(Number(y.name), loc)}));
  const sub = d.subCategory.map((s) => ({...s, label: pick({en: s.name, ar: SUB_AR[s.name] ?? s.name}, loc)}));
  const state = d.state.map((s) => ({...s, label: pick({en: s.name, ar: STATE_AR[s.name] ?? s.name}, loc)}));

  const losers = sub.filter((s) => s.profit < 0).sort((a, b) => a.profit - b.profit);
  const winners = [...sub].sort((a, b) => b.profit - a.profit).slice(0, 5);
  const disc = d.discount;
  const heavy = disc[disc.length - 1];
  const mid = disc[3];
  const noDisc = disc[0];
  const best = month.reduce((a, b) => (b.sales > a.sales ? b : a), month[0]);
  const worstMonth = month.reduce((a, b) => (b.sales < a.sales ? b : a), month[0]);
  const lossStates = state.filter((s) => s.profit < 0);
  const growth = 100 * (d.year[d.year.length - 1].sales / d.year[0].sales - 1);

  const bars = (pts: {label: string; value: number; display?: string}[]): AnswerChartModel => ({kind: 'bars', points: pts});

  const charts: Record<string, AnswerChartModel> = {
    total: {
      kind: 'kpi',
      value: money(t.sales, loc),
      label: pick({en: 'sales across four years', ar: 'مبيعات عبر أربع سنوات'}, loc),
      caption: `${money(t.profit, loc)} ${pick({en: 'profit,', ar: 'ربح،'}, loc)} ${pc(t.margin)} ${pick({en: 'margin', ar: 'هامش'}, loc)}`,
    },
    category: bars(cat.map((c) => ({label: c.label, value: c.profit, display: `${money(c.profit, loc)} · ${pc(c.margin)}`}))),
    losers: bars(losers.map((s) => ({label: s.label, value: s.profit, display: money(s.profit, loc)}))),
    discount: bars(disc.map((b) => ({label: b.name, value: b.margin, display: `${pc(b.margin)} · ${num(b.lines, loc)} ${pick({en: 'lines', ar: 'سطرًا'}, loc)}`}))),
    region: bars(region.map((r) => ({label: r.label, value: r.sales, display: `${money(r.sales, loc)} · ${pc(r.margin)}`}))),
    state: bars([...state].sort((a, b) => a.profit - b.profit).map((s) => ({label: s.label, value: s.profit, display: money(s.profit, loc)}))),
    year: bars(year.map((y) => ({label: y.label, value: y.sales, display: money(y.sales, loc)}))),
    month: {kind: 'line', points: month.map((m) => ({label: m.label, value: m.sales, display: money(m.sales, loc)}))},
    segment: bars(segment.map((s) => ({label: s.label, value: s.sales, display: `${money(s.sales, loc)} · ${pc(s.margin)}`}))),
    ship: bars(ship.map((s) => ({label: s.label, value: s.sales, display: money(s.sales, loc)}))),
    returns: {
      kind: 'kpi',
      value: pc(t.returnRate),
      label: pick({en: 'of orders came back', ar: 'من الطلبات رجعت'}, loc),
      caption: `${num(t.returnedOrders, loc)} ${pick({en: 'returned orders of', ar: 'طلبًا مرتجعًا من'}, loc)} ${num(t.orders, loc)}`,
    },
    winners: bars(winners.map((s) => ({label: s.label, value: s.profit, display: money(s.profit, loc)}))),
  };

  const questions = [
    {
      id: 'total',
      q: {en: 'How big is the business?', ar: 'ما حجم العمل؟'},
      a: {
        en: `${iso(money(t.sales, 'en'))} in sales and ${iso(money(t.profit, 'en'))} profit across ${iso(num(t.orders, 'en'))} orders from ${iso(num(t.customers, 'en'))} customers, at a ${iso(pc(t.margin))} margin over four years.`,
        ar: `${iso(money(t.sales, 'ar'))} مبيعات و${iso(money(t.profit, 'ar'))} ربحًا عبر ${iso(num(t.orders, 'ar'))} طلبًا من ${iso(num(t.customers, 'ar'))} عميلًا، بهامش ${iso(pc(t.margin))} على مدى أربع سنوات.`,
      },
      sql: `SELECT ROUND(SUM(sales), 2) AS sales,\n       ROUND(SUM(profit), 2) AS profit,\n       COUNT(DISTINCT order_id) AS orders\nFROM orders;`,
    },
    {
      id: 'category',
      q: {en: 'Which category makes the money?', ar: 'أي فئة تصنع الربح؟'},
      a: {
        en: `Technology earns ${iso(money(cat[0].profit, 'en'))} at a ${iso(pc(cat[0].margin))} margin on ${iso(money(cat[0].sales, 'en'))} of sales, and Office Supplies earns ${iso(money(cat[2].profit, 'en'))}. Furniture is the problem: ${iso(money(cat[1].sales, 'en'))} of sales returns only ${iso(money(cat[1].profit, 'en'))}, a ${iso(pc(cat[1].margin))} margin.`,
        ar: `التقنية تربح ${iso(money(cat[0].profit, 'ar'))} بهامش ${iso(pc(cat[0].margin))} على مبيعات ${iso(money(cat[0].sales, 'ar'))}، والمستلزمات المكتبية تربح ${iso(money(cat[2].profit, 'ar'))}. الأثاث هو المشكلة: مبيعات ${iso(money(cat[1].sales, 'ar'))} لا تعيد سوى ${iso(money(cat[1].profit, 'ar'))}، أي هامش ${iso(pc(cat[1].margin))}.`,
      },
      sql: `SELECT category,\n       ROUND(SUM(sales), 2) AS sales,\n       ROUND(SUM(profit), 2) AS profit,\n       ROUND(100.0 * SUM(profit) / SUM(sales), 1) AS margin\nFROM orders\nGROUP BY 1\nORDER BY profit DESC;`,
    },
    {
      id: 'losers',
      q: {en: 'Which products lose money?', ar: 'أي المنتجات تخسر؟'},
      a: {
        en: `Two sub-categories are underwater: ${iso(losers[0].label)} at ${iso(money(losers[0].profit, 'en'))} and ${iso(losers[1].label)} at ${iso(money(losers[1].profit, 'en'))}, plus ${iso(losers[2].label)} at ${iso(money(losers[2].profit, 'en'))}. Together they wipe out a large share of the profit the rest of the catalogue makes.`,
        ar: `فئتان فرعيتان تحت الصفر: ${iso(losers[0].label)} بـ${iso(money(losers[0].profit, 'ar'))} و${iso(losers[1].label)} بـ${iso(money(losers[1].profit, 'ar'))}، إضافة إلى ${iso(losers[2].label)} بـ${iso(money(losers[2].profit, 'ar'))}. مجتمعة تمحو نصيبًا كبيرًا من ربح بقية الكتالوج.`,
      },
      sql: `SELECT sub_category,\n       ROUND(SUM(profit), 2) AS profit\nFROM orders\nGROUP BY 1\nHAVING SUM(profit) < 0\nORDER BY profit;`,
    },
    {
      id: 'discount',
      q: {en: 'Does discounting pay?', ar: 'هل الخصم مجدٍ؟'},
      a: {
        en: `No, past 20%. Orders at full price hold a ${iso(pc(noDisc.margin))} margin, and ${iso(mid.name)} discounts still clear ${iso(pc(mid.margin))}. But ${iso('21-40%')} discounts lose ${iso(pc(Math.abs(mid.margin)))} on each sale and anything ${iso('over 40%')} loses ${iso(pc(Math.abs(heavy.margin)))} - those ${iso(num(heavy.lines, 'en'))} lines alone turn ${iso(money(heavy.sales, 'en'))} of sales into ${iso(money(heavy.profit, 'en'))}.`,
        ar: `لا، بعد ٢٠٪. الطلبات بالسعر الكامل تحافظ على هامش ${iso(pc(noDisc.margin))}، وخصومات ${iso(mid.name)} لا تزال تعطي ${iso(pc(mid.margin))}. أما خصومات ٢١-٤٠٪ فتفقد ${iso(pc(Math.abs(disc[3].margin)))} في كل بيعة، وما يتجاوز ٤٠٪ يفقد ${iso(pc(Math.abs(heavy.margin)))} - وتلك ${iso(num(heavy.lines, 'ar'))} سطرًا وحدها تحوّل ${iso(money(heavy.sales, 'ar'))} مبيعات إلى ${iso(money(heavy.profit, 'ar'))}.`,
      },
      sql: `SELECT CASE WHEN discount = 0 THEN '0%'\n            WHEN discount <= 0.1 THEN '1-10%'\n            WHEN discount <= 0.2 THEN '11-20%'\n            WHEN discount <= 0.4 THEN '21-40%'\n            ELSE 'Over 40%' END AS band,\n       ROUND(SUM(profit), 2) AS profit,\n       ROUND(100.0 * SUM(profit) / SUM(sales), 1) AS margin\nFROM orders\nGROUP BY 1;`,
    },
    {
      id: 'region',
      q: {en: 'Which region performs best?', ar: 'أي منطقة الأفضل؟'},
      a: {
        en: `${iso(region[0].label)} leads on sales (${iso(money(region[0].sales, 'en'))}) at a ${iso(pc(region[0].margin))} margin, with ${iso(region[1].label)} close behind. ${iso(region[2].label)} is the weakest on margin at ${iso(pc(region[2].margin))} despite ${iso(money(region[2].sales, 'en'))} of sales.`,
        ar: `${iso(region[0].label)} في المقدمة مبيعًا (${iso(money(region[0].sales, 'ar'))}) بهامش ${iso(pc(region[0].margin))}، و${iso(region[1].label)} قريبة خلفها. ${iso(region[2].label)} الأضعف هامشًا بـ${iso(pc(region[2].margin))} رغم مبيعات ${iso(money(region[2].sales, 'ar'))}.`,
      },
      sql: `SELECT region,\n       ROUND(SUM(sales), 2) AS sales,\n       ROUND(100.0 * SUM(profit) / SUM(sales), 1) AS margin\nFROM orders\nGROUP BY 1\nORDER BY sales DESC;`,
    },
    {
      id: 'state',
      q: {en: 'Which states lose money?', ar: 'أي الولايات تخسر؟'},
      a: {
        en: `${iso(lossStates[0].label)} is the worst: ${iso(money(lossStates[0].sales, 'en'))} of sales and ${iso(money(lossStates[0].profit, 'en'))} of profit. ${iso(state[0].label)} is the strongest state at ${iso(money(state[0].profit, 'en'))}. A state can be busy and still lose money, which is what the map in his dashboard is for.`,
        ar: `${iso(lossStates[0].label)} الأسوأ: مبيعات ${iso(money(lossStates[0].sales, 'ar'))} وربح ${iso(money(lossStates[0].profit, 'ar'))}. ${iso(state[0].label)} أقوى ولاية بـ${iso(money(state[0].profit, 'ar'))}. يمكن أن تكون الولاية مشغولة وتخسر، وهذا ما تخدمه الخريطة في لوحته.`,
      },
      sql: `SELECT state,\n       ROUND(SUM(sales), 2) AS sales,\n       ROUND(SUM(profit), 2) AS profit\nFROM orders\nGROUP BY 1\nORDER BY profit\nLIMIT 10;`,
    },
    {
      id: 'year',
      q: {en: 'Is it growing?', ar: 'هل ينمو؟'},
      a: {
        en: `Sales rose ${iso(pc(growth))} from ${iso(yearNum(2014, 'en'))} to ${iso(yearNum(2017, 'en'))}, reaching ${iso(money(d.year[d.year.length - 1].sales, 'en'))}, and profit grew faster than sales in every year - ${iso(money(d.year[0].profit, 'en'))} to ${iso(money(d.year[d.year.length - 1].profit, 'en'))}.`,
        ar: `ارتفعت المبيعات ${iso(pc(growth))} من ${iso(yearNum(2014, 'ar'))} إلى ${iso(yearNum(2017, 'ar'))} لتصل ${iso(money(d.year[d.year.length - 1].sales, 'ar'))}، ونما الربح أسرع من المبيعات في كل عام - من ${iso(money(d.year[0].profit, 'ar'))} إلى ${iso(money(d.year[d.year.length - 1].profit, 'ar'))}.`,
      },
      sql: `SELECT YEAR(order_date) AS year,\n       ROUND(SUM(sales), 2) AS sales,\n       ROUND(SUM(profit), 2) AS profit\nFROM orders\nGROUP BY 1\nORDER BY 1;`,
    },
    {
      id: 'month',
      q: {en: 'When does the year peak?', ar: 'متى تبلغ السنة ذروتها؟'},
      a: {
        en: `${iso(best.label)} is the strongest month at ${iso(money(best.sales, 'en'))}, and September and December follow it. ${iso(worstMonth.label)} is the weakest at ${iso(money(worstMonth.sales, 'en'))}. The last quarter carries the year, so stock and staffing should follow that shape.`,
        ar: `${iso(best.label)} أقوى شهر بـ${iso(money(best.sales, 'ar'))}، ويليه سبتمبر وديسمبر. ${iso(worstMonth.label)} الأضعف بـ${iso(money(worstMonth.sales, 'ar'))}. الربع الأخير يحمل السنة، فيجب أن يتبعه المخزون والتوظيف.`,
      },
      sql: `SELECT MONTH(order_date) AS month,\n       ROUND(SUM(sales), 2) AS sales\nFROM orders\nGROUP BY 1\nORDER BY 2 DESC;`,
    },
    {
      id: 'segment',
      q: {en: 'Who buys?', ar: 'من يشتري؟'},
      a: {
        en: `Consumers are half the business: ${iso(money(segment[0].sales, 'en'))} at a ${iso(pc(segment[0].margin))} margin, against ${iso(money(segment[1].sales, 'en'))} from corporate buyers at ${iso(pc(segment[1].margin))} and ${iso(money(segment[2].sales, 'en'))} from home offices at ${iso(pc(segment[2].margin))}. The small segment is the most profitable per dollar.`,
        ar: `الأفراد نصف العمل: ${iso(money(segment[0].sales, 'ar'))} بهامش ${iso(pc(segment[0].margin))}، مقابل ${iso(money(segment[1].sales, 'ar'))} من الشركات بهامش ${iso(pc(segment[1].margin))} و${iso(money(segment[2].sales, 'ar'))} من المكاتب المنزلية بهامش ${iso(pc(segment[2].margin))}. الشريحة الأصغر هي الأربح لكل دولار.`,
      },
      sql: `SELECT segment,\n       ROUND(SUM(sales), 2) AS sales,\n       ROUND(100.0 * SUM(profit) / SUM(sales), 1) AS margin\nFROM orders\nGROUP BY 1\nORDER BY sales DESC;`,
    },
    {
      id: 'ship',
      q: {en: 'How do orders ship?', ar: 'كيف تُشحن الطلبات؟'},
      a: {
        en: `Standard Class carries ${iso(pc(100 * ship[0].sales / t.sales))} of sales and orders arrive in ${iso(num(t.avgDelivery, 'en', 1))} days on average. Faster modes are small in volume but slightly better on margin - First Class at ${iso(pc(ship[2].margin))} against ${iso(pc(ship[0].margin))} for standard.`,
        ar: `الشحن القياسي يحمل ${iso(pc(100 * ship[0].sales / t.sales))} من المبيعات وتصل الطلبات في ${iso(num(t.avgDelivery, 'ar', 1))} أيام في المتوسط. الطرق الأسرع صغيرة الحجم لكنها أفضل هامشًا قليلًا - الدرجة الأولى ${iso(pc(ship[2].margin))} مقابل ${iso(pc(ship[0].margin))} للقياسي.`,
      },
      sql: `SELECT ship_mode,\n       ROUND(SUM(sales), 2) AS sales,\n       ROUND(100.0 * SUM(profit) / SUM(sales), 1) AS margin,\n       ROUND(AVG(delivery_duration), 1) AS days\nFROM orders\nGROUP BY 1\nORDER BY sales DESC;`,
    },
    {
      id: 'returns',
      q: {en: 'How many orders come back?', ar: 'كم طلبًا يرجع؟'},
      a: {
        en: `${iso(num(t.returnedOrders, 'en'))} of ${iso(num(t.orders, 'en'))} orders were returned, ${iso(pc(t.returnRate))}. Technology returns most (${iso(pc(cat[0].returnRate))}) and Office Supplies least (${iso(pc(cat[2].returnRate))}), which is the opposite of the margin ranking.`,
        ar: `${iso(num(t.returnedOrders, 'ar'))} من ${iso(num(t.orders, 'ar'))} طلبًا رجعت، أي ${iso(pc(t.returnRate))}. التقنية الأكثر إرجاعًا (${iso(pc(cat[0].returnRate))}) والمستلزمات المكتبية الأقل (${iso(pc(cat[2].returnRate))})، وهو عكس ترتيب الهامش.`,
      },
      sql: `SELECT o.category,\n       COUNT(DISTINCT o.order_id) AS orders,\n       COUNT(DISTINCT r.order_id) AS returned,\n       ROUND(100.0 * COUNT(DISTINCT r.order_id) / COUNT(DISTINCT o.order_id), 1) AS return_rate\nFROM orders o\nLEFT JOIN returns r ON r.order_id = o.order_id AND r.returned = 'Yes'\nGROUP BY 1;`,
    },
    {
      id: 'winners',
      q: {en: 'Which products carry the profit?', ar: 'أي المنتجات تحمل الربح؟'},
      a: {
        en: `${iso(winners[0].label)} is the biggest earner at ${iso(money(winners[0].profit, 'en'))} on ${iso(money(winners[0].sales, 'en'))} of sales, then ${iso(winners[1].label)} at ${iso(money(winners[1].profit, 'en'))}. The top five sub-categories make more profit than the rest of the catalogue combined.`,
        ar: `${iso(winners[0].label)} الأكبر ربحًا بـ${iso(money(winners[0].profit, 'ar'))} على مبيعات ${iso(money(winners[0].sales, 'ar'))}، ثم ${iso(winners[1].label)} بـ${iso(money(winners[1].profit, 'ar'))}. أعلى خمس فئات فرعية تحقق ربحًا أكبر من بقية الكتالوج مجتمعة.`,
      },
      sql: `SELECT sub_category,\n       ROUND(SUM(profit), 2) AS profit\nFROM orders\nGROUP BY 1\nORDER BY profit DESC\nLIMIT 5;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the sales data', ar: 'اسأل بيانات المبيعات'}, loc),
    intro: pick(
      {
        en: '9,994 order lines from his sales workbook: four years of US retail across three categories, four regions and three customer segments, with discounts, profit and returns. Summarised at build time; only group totals are published, no customer name or address.',
        ar: '٩٬٩٩٤ سطر طلب من ملف مبيعاته: أربع سنوات من تجزئة الولايات المتحدة عبر ثلاث فئات وأربع مناطق وثلاث شرائح عملاء، مع الخصومات والربح والمرتجعات. مُلخّصة وقت البناء؛ تُنشر الإجماليات فقط بلا اسم عميل أو عنوان.',
      },
      loc
    ),
    meta: pick(
      {en: '9,994 lines · 5,009 orders · $2.30M sales · $286K profit', ar: '٩٬٩٩٤ سطرًا · ٥٬٠٠٩ طلبات · ٢٫٣٠ مليون دولار مبيعات · ٢٨٦ ألف دولار ربح'},
      loc
    ),
    sqlLabel: pick({en: 'Query', ar: 'الاستعلام'}, loc),
    kpis: [
      {value: money(t.sales, loc), label: pick({en: 'Total sales', ar: 'إجمالي المبيعات'}, loc)},
      {value: money(t.profit, loc), label: pick({en: 'Profit', ar: 'الربح'}, loc)},
      {value: pc(t.margin), label: pick({en: 'Margin', ar: 'الهامش'}, loc)},
      {value: pc(t.returnRate), label: pick({en: 'Return rate', ar: 'نسبة الإرجاع'}, loc)},
    ],
    charts: [
      {title: pick({en: 'Profit by category', ar: 'الربح حسب الفئة'}, loc), items: cat.map((c) => ({name: c.label, value: c.profit, label: money(c.profit, loc)}))},
      {title: pick({en: 'Margin by discount band', ar: 'الهامش حسب شريحة الخصم'}, loc), items: disc.map((b) => ({name: b.name, value: b.margin, label: pc(b.margin)}))},
      {title: pick({en: 'Sales by region', ar: 'المبيعات حسب المنطقة'}, loc), items: region.map((r) => ({name: r.label, value: r.sales, label: money(r.sales, loc)}))},
      {title: pick({en: 'Profit in the ten biggest states', ar: 'الربح في أكبر عشر ولايات'}, loc), items: [...state].sort((a, b) => b.profit - a.profit).map((s) => ({name: s.label, value: s.profit, label: money(s.profit, loc)}))},
      {title: pick({en: 'Sales by year', ar: 'المبيعات حسب السنة'}, loc), items: year.map((y) => ({name: y.label, value: y.sales, label: money(y.sales, loc)}))},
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
        en: 'Data: his Sales Dashboard workbook (Orders 9,994 rows, Return 296 orders). Figures computed at build time; the written analysis is the Company X report on the same figures.',
        ar: 'البيانات: ملف Sales Dashboard الخاص به (٩٬٩٩٤ سطر طلب، ٢٩٦ طلبًا مرتجعًا). الأرقام محسوبة وقت البناء، والتحليل المكتوب هو تقرير Company X على نفس الأرقام.',
      },
      loc
    ),
  };
}
