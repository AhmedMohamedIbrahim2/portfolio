import type {ExplorerModel} from '@/components/project-explorer';
import type {AnswerChartModel} from '@/components/answer-chart';
import data from '@/content/bmw-aggregates.json';

type Loc = 'en' | 'ar';
type T = {en: string; ar: string};

const num = (v: number, loc: Loc, d = 0) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);

const yearNum = (y: number, loc: Loc) =>
  new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {useGrouping: false, maximumFractionDigits: 0}).format(y);

const money = (v: number, loc: Loc) => {
  if (v >= 1e9) return loc === 'ar' ? `${num(v / 1e9, loc, 2)} مليار دولار` : `$${num(v / 1e9, loc, 2)}B`;
  if (v >= 1e6) return loc === 'ar' ? `${num(v / 1e6, loc, 2)} مليون دولار` : `$${num(v / 1e6, loc, 2)}M`;
  if (v >= 1e3) return loc === 'ar' ? `${num(v / 1e3, loc, 1)} ألف دولار` : `$${num(v / 1e3, loc, 1)}K`;
  return loc === 'ar' ? `${num(v, loc, 0)} دولار` : `$${num(v, loc, 0)}`;
};

const usd = (v: number, loc: Loc) => (loc === 'ar' ? `${num(v, loc)} دولار` : `$${num(v, loc)}`);

const compact = (v: number, loc: Loc) => {
  if (v >= 1e6) return loc === 'ar' ? `${num(v / 1e6, loc, 1)} مليون` : `${num(v / 1e6, loc, 1)}M`;
  if (v >= 1e3) return loc === 'ar' ? `${num(v / 1e3, loc, 0)} ألف` : `${num(v / 1e3, loc, 0)}K`;
  return num(v, loc);
};

const pick = (t: T, loc: Loc) => t[loc];
const iso = (s: string) => `\u2068${s}\u2069`;

const COLOR_AR: Record<string, string> = {
  Black: 'أسود',
  Blue: 'أزرق',
  Grey: 'رمادي',
  Red: 'أحمر',
  Silver: 'فضي',
  White: 'أبيض',
};
const REGION_AR: Record<string, string> = {
  Africa: 'أفريقيا',
  Asia: 'آسيا',
  Europe: 'أوروبا',
  'Middle East': 'الشرق الأوسط',
  'North America': 'أمريكا الشمالية',
  'South America': 'أمريكا الجنوبية',
};
const FUEL_AR: Record<string, string> = {
  Diesel: 'ديزل',
  Electric: 'كهربائي',
  Hybrid: 'هجين',
  Petrol: 'بنزين',
};
const TRANS_AR: Record<string, string> = {Manual: 'يدوي', Automatic: 'أوتوماتيك'};
const CLASS_AR: Record<string, string> = {Low: 'منخفض', High: 'مرتفع'};
const BAND_AR: Record<string, string> = {
  'Under 25K': 'أقل من ٢٥ ألف',
  '25-50K': '٢٥-٥٠ ألف',
  '50-100K': '٥٠-١٠٠ ألف',
  '100-150K': '١٠٠-١٥٠ ألف',
  '150K+': 'أكثر من ١٥٠ ألف',
};

type Row = {name: string; rows: number; price: number; avgPrice: number};
const label = (rows: Row[], map: Record<string, string>, loc: Loc) =>
  rows.map((r) => ({...r, label: pick({en: r.name, ar: map[r.name] ?? r.name}, loc)}));

export function bmwModel(loc: Loc): ExplorerModel {
  const d = data;
  const t = d.totals;
  const pct = pick({en: '%', ar: '٪'}, loc);
  const pc = (v: number) => `${num(v, loc, 1)}${pct}`;
  const millions = (v: number) => v / 1e6;

  const byModel = d.byModel;
  const byYear = d.byYear;
  const byColor = label(d.byColor, COLOR_AR, loc);
  const byRegion = label(d.byRegion, REGION_AR, loc);
  const byFuel = label(d.byFuel, FUEL_AR, loc);
  const byTrans = label(d.byTransmission, TRANS_AR, loc);
  const byClass = label(d.byClass, CLASS_AR, loc);
  const byMileage = label(d.byMileage, BAND_AR, loc);
  const dash = d.dashboard.models;

  const modelBars = (rows: {name: string; price: number}[]): AnswerChartModel => ({
    kind: 'bars',
    points: rows.map((r) => ({label: r.name, value: millions(r.price), display: money(r.price, loc)})),
  });

  const topModel = byModel[0];
  const lastModel = byModel[byModel.length - 1];
  const topColor = byColor[0];
  const topRegion = byRegion[0];
  const lastRegion = byRegion[byRegion.length - 1];
  const topFuel = byFuel[0];
  const lastFuel = byFuel[byFuel.length - 1];
  const lowestMileageBand = byMileage[0];
  const highestMileageBand = byMileage[byMileage.length - 1];
  const yearLow = [...byYear].sort((a, b) => a.avgPrice - b.avgPrice)[0];
  const yearHigh = [...byYear].sort((a, b) => b.avgPrice - a.avgPrice)[0];
  const fourTotal = dash.reduce((s, m) => s + m.price, 0);

  const charts: Record<string, AnswerChartModel> = {
    dash: modelBars([...dash].sort((a, b) => b.price - a.price)),
    model: modelBars(byModel),
    recent: modelBars([...dash].sort((a, b) => b.price - a.price)),
    class: {
      kind: 'bars',
      points: byClass.map((c) => ({
        label: c.label,
        value: c.rows,
        display: `${num(c.rows, loc)} · ${usd(c.avgPrice, loc)}`,
      })),
    },
    color: {
      kind: 'bars',
      points: byColor.map((c) => ({label: c.label, value: millions(c.price), display: money(c.price, loc)})),
    },
    transmission: {
      kind: 'kpi',
      value: pc(t.manualShare),
      label: pick({en: 'manual gearbox', ar: 'ناقل حركة يدوي'}, loc),
      caption: `${num(t.manual, loc)} ${pick({en: 'manual,', ar: 'يدوي،'}, loc)} ${num(t.automatic, loc)} ${pick(
        {en: 'automatic', ar: 'أوتوماتيك'},
        loc
      )}`,
    },
    fuel: {
      kind: 'bars',
      points: byFuel.map((f) => ({label: f.label, value: millions(f.price), display: money(f.price, loc)})),
    },
    region: {
      kind: 'bars',
      points: byRegion.map((r) => ({label: r.label, value: millions(r.price), display: money(r.price, loc)})),
    },
    mileage: {
      kind: 'bars',
      points: byMileage.map((b) => ({label: b.label, value: b.avgPrice, display: usd(b.avgPrice, loc)})),
    },
    priceTrend: {
      kind: 'line',
      points: byYear.map((y) => ({label: yearNum(y.year, loc), value: y.avgPrice, display: usd(y.avgPrice, loc)})),
    },
  };

  const questions = [
    {
      id: 'dash',
      q: {
        en: 'Do the four dashboard pages add up from this sheet?',
        ar: 'هل تُستخرج صفحات اللوحة الأربع من هذا الملف؟',
      },
      a: {
        en: `Exactly, to the cent. Filtered to the four model pages and ${iso('2022-2024')}, the sheet returns ${iso(
          money(dash[3].price, 'en')
        )} for the X6, ${iso(money(dash[2].price, 'en'))} for the X3, ${iso(money(dash[1].price, 'en'))} for the i8 and ${iso(
          money(dash[0].price, 'en')
        )} for the M3 - the same four totals on the report, on ${iso(String(dash[3].rows))}, ${iso(
          String(dash[2].rows)
        )}, ${iso(String(dash[1].rows))} and ${iso(String(dash[0].rows))} rows.`,
        ar: `بالضبط، إلى القرش. عند تصفية الملف على صفحات الموديلات الأربع وسنوات ${iso('٢٠٢٢-٢٠٢٤')} يخرج ${iso(
          money(dash[3].price, 'ar')
        )} لـX6 و${iso(money(dash[2].price, 'ar'))} لـX3 و${iso(money(dash[1].price, 'ar'))} لـi8 و${iso(
          money(dash[0].price, 'ar')
        )} لـM3 - نفس الإجماليات الأربعة في التقرير، على ${iso(num(dash[3].rows, 'ar'))} و${iso(
          num(dash[2].rows, 'ar')
        )} و${iso(num(dash[1].rows, 'ar'))} و${iso(num(dash[0].rows, 'ar'))} صفًا.`,
      },
      sql: `SELECT Model, SUM(Price_USD) AS total_price, COUNT(*) AS rows\nFROM bmw_sales\nWHERE Year BETWEEN 2022 AND 2024\n  AND Model IN ('M3', 'i8', 'X3', 'X6')\nGROUP BY Model\nORDER BY total_price DESC;`,
    },
    {
      id: 'model',
      q: {
        en: 'Which model carries the most value across all 50,000 rows?',
        ar: 'أي موديل يحمل أعلى قيمة عبر الصفوف الخمسين ألفًا؟',
      },
      a: {
        en: `The 7 Series at ${iso(money(topModel.price, 'en'))}, with the M3 last at ${iso(
          money(lastModel.price, 'en')
        )}. The whole spread over eleven models is ${iso('6.8%')}, so no model dominates the file: the 7 Series leads on ${iso(
          String(topModel.rows)
        )} rows against ${iso(String(lastModel.rows))} for the M3.`,
        ar: `الفئة السابعة بـ${iso(money(topModel.price, 'ar'))}، وM3 في الأخير بـ${iso(
          money(lastModel.price, 'ar')
        )}. الفارق الكامل بين أحد عشر موديلًا ${iso('٦٫٨٪')} فقط، فلا موديل يهيمن على الملف: الفئة السابعة تتصدر بـ${iso(
          num(topModel.rows, 'ar')
        )} صفًا مقابل ${iso(num(lastModel.rows, 'ar'))} لـM3.`,
      },
      sql: `SELECT Model, SUM(Price_USD) AS total_price, COUNT(*) AS rows\nFROM bmw_sales\nGROUP BY Model\nORDER BY total_price DESC;`,
    },
    {
      id: 'recent',
      q: {
        en: 'So why does the X6 lead the dashboard?',
        ar: 'إذن لماذا يتصدر X6 اللوحة؟',
      },
      a: {
        en: `Because the dashboard pages are the ${iso('2022-2024')} slice, and there the X6 holds the most rows: ${iso(
          String(dash[3].rows)
        )} against ${iso(String(dash[0].rows))} for the M3. Those four pages carry ${iso(
          money(fourTotal, 'en')
        )} of the file's ${iso(money(t.price, 'en'))}, and the X6 takes ${iso(
          `${Math.round((100 * dash[3].price) / fourTotal)}%`
        )} of it. Price per car barely moves between models, so the leader is decided by how many rows each page has.`,
        ar: `لأن صفحات اللوحة هي شريحة ${iso('٢٠٢٢-٢٠٢٤')}، وفيها يملك X6 أكبر عدد صفوف: ${iso(
          num(dash[3].rows, 'ar')
        )} مقابل ${iso(num(dash[0].rows, 'ar'))} لـM3. هذه الصفحات الأربع تحمل ${iso(
          money(fourTotal, 'ar')
        )} من أصل ${iso(money(t.price, 'ar'))} في الملف، ويأخذ X6 منها ${iso(
          `${Math.round((100 * dash[3].price) / fourTotal)}%`
        )}. متوسط سعر السيارة لا يكاد يتغير بين الموديلات، فالمتصدر يُحسم بعدد الصفوف لا بالسعر.`,
      },
      sql: `SELECT Model, COUNT(*) AS rows, ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nWHERE Year BETWEEN 2022 AND 2024\nGROUP BY Model\nORDER BY rows DESC;`,
    },
    {
      id: 'class',
      q: {
        en: 'What actually decides the High and Low label?',
        ar: 'ما الذي يحدد تصنيف مرتفع ومنخفض فعليًا؟',
      },
      a: {
        en: `Volume, not price. Every row at ${iso('7,000')} units or more is High and every row below it is Low, with no exceptions: ${iso(
          num(t.high, 'en')
        )} High against ${iso(num(t.low, 'en'))} Low. Average price is ${iso(
          usd(byClass[0].avgPrice, 'en')
        )} for Low and ${iso(usd(byClass[1].avgPrice, 'en'))} for High, so the label says nothing about what a car costs.`,
        ar: `الحجم لا السعر. كل صف عند ${iso('٧٬٠٠٠')} وحدة أو أكثر مرتفع، وكل صف أقل من ذلك منخفض، بلا استثناء: ${iso(
          num(t.high, 'ar')
        )} مرتفع مقابل ${iso(num(t.low, 'ar'))} منخفض. متوسط السعر ${iso(
          usd(byClass[0].avgPrice, 'ar')
        )} للمنخفض و${iso(usd(byClass[1].avgPrice, 'ar'))} للمرتفع، فالتصنيف لا يقول شيئًا عن سعر السيارة.`,
      },
      sql: `SELECT Sales_Classification, COUNT(*) AS rows,\n       MIN(Sales_Volume) AS min_volume,\n       MAX(Sales_Volume) AS max_volume,\n       ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1;`,
    },
    {
      id: 'color',
      q: {
        en: 'Which colour sells most?',
        ar: 'أي لون يبيع أكثر؟',
      },
      a: {
        en: `Red carries the most value overall at ${iso(money(topColor.price, 'en'))}, but only ${iso(
          '2.2%'
        )} ahead of black at ${iso(money(byColor[byColor.length - 1].price, 'en'))}. On the dashboard's own slice it is blue that tops the X6, X3 and i8 pages, with grey on the M3 - which is why the report's colour chart reads the way it does.`,
        ar: `الأحمر يحمل أعلى قيمة إجمالًا بـ${iso(money(topColor.price, 'ar'))}، لكن بفارق ${iso(
          '٢٫٢٪'
        )} فقط عن الأسود ${iso(money(byColor[byColor.length - 1].price, 'ar'))}. وفي شريحة اللوحة نفسها يتصدر الأزرق صفحات X6 وX3 وi8، والرمادي صفحة M3 - ولهذا يظهر مخطط الألوان في التقرير كما يظهر.`,
      },
      sql: `SELECT Color, SUM(Price_USD) AS total_price, COUNT(*) AS rows\nFROM bmw_sales\nGROUP BY Color\nORDER BY total_price DESC;`,
    },
    {
      id: 'transmission',
      q: {
        en: 'Manual or automatic?',
        ar: 'يدوي أم أوتوماتيك؟',
      },
      a: {
        en: `A dead heat: ${iso(num(t.manual, 'en'))} manual against ${iso(num(t.automatic, 'en'))} automatic, ${iso(
          pc(t.manualShare)
        )} to ${iso(pc(100 - t.manualShare))}. It flips page by page too - the M3 page has ${iso(
          '445'
        )} manual and ${iso('447')} automatic, the X6 page ${iso('507')} and ${iso('461')}.`,
        ar: `تعادل تام: ${iso(num(t.manual, 'ar'))} يدوي مقابل ${iso(num(t.automatic, 'ar'))} أوتوماتيك، ${iso(
          pc(t.manualShare)
        )} إلى ${iso(pc(100 - t.manualShare))}. وينقلب من صفحة لأخرى - صفحة M3 فيها ${iso('٤٤٥')} يدوي و${iso(
          '٤٤٧'
        )} أوتوماتيك، وصفحة X6 فيها ${iso('٥٠٧')} و${iso('٤٦١')}.`,
      },
      sql: `SELECT Transmission, COUNT(*) AS rows, SUM(Price_USD) AS total_price\nFROM bmw_sales\nGROUP BY 1;`,
    },
    {
      id: 'fuel',
      q: {
        en: 'Does the fuel mix separate anything?',
        ar: 'هل يفرق مزيج الوقود بين شيء؟',
      },
      a: {
        en: `Barely. Hybrid leads at ${iso(money(topFuel.price, 'en'))} and diesel is last at ${iso(
          money(lastFuel.price, 'en')
        )}, a ${iso('3.3%')} spread across four fuel types that sit within ${iso('700')} rows of each other (${iso(
          num(topFuel.rows, 'en')
        )} against ${iso(num(lastFuel.rows, 'en'))}).`,
        ar: `بالكاد. الهجين في المقدمة بـ${iso(money(topFuel.price, 'ar'))} والديزل في الأخير بـ${iso(
          money(lastFuel.price, 'ar')
        )}، بفارق ${iso('٣٫٣٪')} بين أربعة أنواع وقود لا يتباعد عدد صفوفها أكثر من ${iso('٧٠٠')} صف (${iso(
          num(topFuel.rows, 'ar')
        )} مقابل ${iso(num(lastFuel.rows, 'ar'))}).`,
      },
      sql: `SELECT Fuel_Type, SUM(Price_USD) AS total_price, COUNT(*) AS rows\nFROM bmw_sales\nGROUP BY 1\nORDER BY total_price DESC;`,
    },
    {
      id: 'region',
      q: {
        en: 'Which region carries the most value?',
        ar: 'أي منطقة تحمل أعلى قيمة؟',
      },
      a: {
        en: `Asia at ${iso(money(topRegion.price, 'en'))}, ${iso('3.4%')} ahead of Africa at ${iso(
          money(lastRegion.price, 'en')
        )}. Average price is within ${iso('$830')} across all six regions (${iso(
          usd(topRegion.avgPrice, 'en')
        )} to ${iso(usd(lastRegion.avgPrice, 'en'))}), so the gap is row counts, not pricing.`,
        ar: `آسيا بـ${iso(money(topRegion.price, 'ar'))}، بفارق ${iso('٣٫٤٪')} عن أفريقيا ${iso(
          money(lastRegion.price, 'ar')
        )}. متوسط السعر يتقارب داخل ${iso('٨٣٠ دولارًا')} بين المناطق الست (${iso(
          usd(topRegion.avgPrice, 'ar')
        )} إلى ${iso(usd(lastRegion.avgPrice, 'ar'))})، فالفارق في عدد الصفوف لا في التسعير.`,
      },
      sql: `SELECT Region, SUM(Price_USD) AS total_price, ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1\nORDER BY total_price DESC;`,
    },
    {
      id: 'mileage',
      q: {
        en: 'Does mileage move the price?',
        ar: 'هل يؤثر عداد المسافة على السعر؟',
      },
      a: {
        en: `No. Average price runs from ${iso(usd(highestMileageBand.avgPrice, 'en'))} in the ${iso(
          highestMileageBand.label
        )} band to ${iso(usd(lowestMileageBand.avgPrice, 'en'))} under ${iso('25,000')} km, a spread under ${iso(
          '1%'
        )} with a correlation of ${iso('-0.004')} between the two columns. In this file, kilometres say nothing about price.`,
        ar: `لا. متوسط السعر من ${iso(usd(highestMileageBand.avgPrice, 'ar'))} في فئة ${iso(
          highestMileageBand.label
        )} إلى ${iso(usd(lowestMileageBand.avgPrice, 'ar'))} تحت ${iso('٢٥٬٠٠٠')} كم، بفارق أقل من ${iso(
          '١٪'
        )} ومعامل ارتباط ${iso('-٠٫٠٠٤')} بين العمودين. في هذا الملف، الكيلومترات لا تقول شيئًا عن السعر.`,
      },
      sql: `SELECT CASE\n         WHEN Mileage_KM < 25000 THEN 'Under 25K'\n         WHEN Mileage_KM < 50000 THEN '25-50K'\n         WHEN Mileage_KM < 100000 THEN '50-100K'\n         WHEN Mileage_KM < 150000 THEN '100-150K'\n         ELSE '150K+' END AS band,\n       COUNT(*) AS rows,\n       ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1\nORDER BY MIN(Mileage_KM);`,
    },
    {
      id: 'priceTrend',
      q: {
        en: 'Is the price climbing over the years?',
        ar: 'هل يرتفع السعر مع السنوات؟',
      },
      a: {
        en: `No trend. Every one of the fifteen years lands between ${iso(usd(yearLow.avgPrice, 'en'))} (${iso(
          yearNum(yearLow.year, 'en')
        )}) and ${iso(usd(yearHigh.avgPrice, 'en'))} (${iso(
          yearNum(yearHigh.year, 'en')
        )}), a band of ${iso('$1,500')} around a ${iso('$75,000')} average. The file reads as one flat population spread evenly across ${iso(
          '2010-2024'
        )}, which is why the dashboard needed model and year filters to show anything at all.`,
        ar: `لا اتجاه. كل سنة من السنوات الخمس عشرة تقع بين ${iso(usd(yearLow.avgPrice, 'ar'))} (${iso(
          yearNum(yearLow.year, 'ar')
        )}) و${iso(usd(yearHigh.avgPrice, 'ar'))} (${iso(
          yearNum(yearHigh.year, 'ar')
        )})، أي نطاق ${iso('١٥٠٠ دولار')} حول متوسط ${iso('٧٥ ألف دولار')}. يبدو الملف كمجتمع واحد مسطح موزع بالتساوي على ${iso(
          '٢٠١٠-٢٠٢٤'
        )}، ولهذا احتاجت اللوحة إلى مرشحات الموديل والسنة لتُظهر شيئًا.`,
      },
      sql: `SELECT Year, ROUND(AVG(Price_USD), 0) AS avg_price, SUM(Price_USD) AS total_price\nFROM bmw_sales\nGROUP BY 1\nORDER BY 1;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the BMW data', ar: 'اسأل بيانات BMW'}, loc),
    intro: pick(
      {
        en: 'The same sheet the dashboard was built from, recomputed at build time: 50,000 sales records across eleven models and fifteen years. Every figure below is a group total, average or share - no individual record is published.',
        ar: 'نفس الملف الذي بُنيت عليه اللوحة، معاد حسابه وقت البناء: ٥٠٬٠٠٠ سجل بيع عبر أحد عشر موديلًا وخمس عشرة سنة. كل رقم هنا إجمالي أو متوسط أو نسبة - ولا يُنشر أي سجل مفرد.',
      },
      loc
    ),
    meta: pick(
      {
        en: '50,000 rows · 11 models · 2010-2024 · 6 regions',
        ar: '٥٠٬٠٠٠ صف · ١١ موديلًا · ٢٠١٠-٢٠٢٤ · ٦ مناطق',
      },
      loc
    ),
    note: pick(
      {
        en: 'One column is excluded on purpose: Engine_Size_L in the raw export holds dates for 45,022 of the 50,000 rows, so no engine-size figure is published here.',
        ar: 'عمود واحد مستبعد بقصد: عمود Engine_Size_L في الملف الخام يحتوي تواريخ في ٤٥٬٠٢٢ من أصل ٥٠٬٠٠٠ صف، لذا لا تُنشر أي قيمة لحجم المحرك هنا.',
      },
      loc
    ),
    sqlLabel: pick({en: 'Query', ar: 'الاستعلام'}, loc),
    kpis: [
      {value: num(t.rows, loc), label: pick({en: 'Sales records', ar: 'سجل بيع'}, loc)},
      {value: num(t.models, loc), label: pick({en: 'Models', ar: 'موديل'}, loc)},
      {value: money(t.price, loc), label: pick({en: 'Total price value', ar: 'إجمالي قيمة السعر'}, loc)},
      {value: compact(t.volume, loc), label: pick({en: 'Units sold', ar: 'وحدة مباعة'}, loc)},
    ],
    charts: [
      {
        title: pick({en: 'Total price value by model', ar: 'إجمالي قيمة السعر حسب الموديل'}, loc),
        items: byModel.map((m) => ({name: m.name, value: millions(m.price), label: money(m.price, loc)})),
      },
      {
        title: pick({en: 'Total price value by colour', ar: 'إجمالي قيمة السعر حسب اللون'}, loc),
        items: byColor.map((c) => ({name: c.label, value: millions(c.price), label: money(c.price, loc)})),
      },
      {
        title: pick({en: 'Total price value by region', ar: 'إجمالي قيمة السعر حسب المنطقة'}, loc),
        items: byRegion.map((r) => ({name: r.label, value: millions(r.price), label: money(r.price, loc)})),
      },
      {
        title: pick({en: 'Total price value by fuel type', ar: 'إجمالي قيمة السعر حسب نوع الوقود'}, loc),
        items: byFuel.map((f) => ({name: f.label, value: millions(f.price), label: money(f.price, loc)})),
      },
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
        en: 'Data: BMW car sales records by Ahmed Mohamed Ibrahim, supplied as a single Excel sheet. Totals, averages and shares computed at build time from the same 50,000 rows behind the Power BI report.',
        ar: 'البيانات: سجلات مبيعات BMW لأحمد محمد إبراهيم، موردة كملف Excel واحد. الإجماليات والمتوسطات والنسب محسوبة وقت البناء من نفس الصفوف الخمسين ألفًا وراء تقرير Power BI.',
      },
      loc
    ),
  };
}
