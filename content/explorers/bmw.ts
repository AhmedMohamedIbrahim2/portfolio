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
const CLASS_AR: Record<string, string> = {Low: 'منخفض', High: 'مرتفع'};
const BAND_AR: Record<string, string> = {
  'Under 25K': 'أقل من ٢٥ ألف',
  '25-50K': '٢٥-٥٠ ألف',
  '50-100K': '٥٠-١٠٠ ألف',
  '100-150K': '١٠٠-١٥٠ ألف',
  '150K+': 'أكثر من ١٥٠ ألف',
};

type Named = {name: string};
const label = <T extends Named>(rows: T[], map: Record<string, string>, loc: Loc): (T & {label: string})[] =>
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
  const byClass = label(d.byClass, CLASS_AR, loc);
  const byMileage = label(d.byMileage, BAND_AR, loc);
  const dash = d.dashboard.models;
  const dashByPrice = [...dash].sort((a, b) => b.price - a.price);

  const modelBars = (rows: {name: string; price: number}[]): AnswerChartModel => ({
    kind: 'bars',
    points: rows.map((r) => ({label: r.name, value: millions(r.price), display: money(r.price, loc)})),
  });

  const topModel = byModel[0];
  const lastModel = byModel[byModel.length - 1];
  const topColor = byColor[0];
  const lastColor = byColor[byColor.length - 1];
  const topRegion = byRegion[0];
  const lastRegion = byRegion[byRegion.length - 1];
  const topFuel = byFuel[0];
  const lastFuel = byFuel[byFuel.length - 1];
  const cheapestBand = [...byMileage].sort((a, b) => a.avgPrice - b.avgPrice)[0];
  const dearestBand = [...byMileage].sort((a, b) => b.avgPrice - a.avgPrice)[0];
  const yearLow = [...byYear].sort((a, b) => a.avgPrice - b.avgPrice)[0];
  const yearHigh = [...byYear].sort((a, b) => b.avgPrice - a.avgPrice)[0];
  const yearSumLow = [...byYear].sort((a, b) => a.price - b.price)[0];
  const yearSumHigh = [...byYear].sort((a, b) => b.price - a.price)[0];
  const fourTotal = dash.reduce((s, m) => s + m.price, 0);
  const dashAvgLow = Math.min(...dash.map((m) => m.price / m.rows));
  const dashAvgHigh = Math.max(...dash.map((m) => m.price / m.rows));

  const charts: Record<string, AnswerChartModel> = {
    dash: modelBars(dashByPrice),
    model: modelBars(byModel),
    recent: modelBars(dashByPrice),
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
      label: pick({en: 'of rows are manual', ar: 'من الصفوف يدوية'}, loc),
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
        en: `At the precision the report displays, yes. Filtered to the four model pages and ${iso(
          '2022-2024'
        )}, the sheet returns ${iso(money(dash[3].price, 'en'))} for the X6, ${iso(money(dash[2].price, 'en'))} for the X3, ${iso(
          money(dash[1].price, 'en')
        )} for the i8 and ${iso(money(dash[0].price, 'en'))} for the M3 - the same four Sum of Price_USD values the dashboard shows, on the same row counts (${iso(
          num(dash[3].rows, loc)
        )}, ${iso(num(dash[2].rows, loc))}, ${iso(num(dash[1].rows, loc))}, ${iso(
          num(dash[0].rows, loc)
        )}) and the same transmission splits (${iso('507/461')}, ${iso('473/464')}, ${iso('486/436')}, ${iso(
          '445/447'
        )}).`,
        ar: `بالدقة التي يعرضها التقرير، نعم. عند تصفية الملف على صفحات الموديلات الأربع وسنوات ${iso(
          '٢٠٢٢-٢٠٢٤'
        )} يخرج ${iso(money(dash[3].price, 'ar'))} لـX6 و${iso(money(dash[2].price, 'ar'))} لـX3 و${iso(
          money(dash[1].price, 'ar')
        )} لـi8 و${iso(money(dash[0].price, 'ar'))} لـM3 - نفس قيم مجموع Price_USD الأربع في اللوحة، على نفس عدد الصفوف (${iso(
          num(dash[3].rows, 'ar')
        )} و${iso(num(dash[2].rows, 'ar'))} و${iso(num(dash[1].rows, 'ar'))} و${iso(
          num(dash[0].rows, 'ar')
        )}) ونفس تقسيم ناقل الحركة (${iso('٥٠٧/٤٦١')} و${iso('٤٧٣/٤٦٤')} و${iso('٤٨٦/٤٣٦')} و${iso('٤٤٥/٤٤٧')}).`,
      },
      sql: `SELECT Model,\n       COUNT(*) AS rows,\n       SUM(Price_USD) AS sum_price,\n       SUM(CASE WHEN Transmission = 'Manual' THEN 1 ELSE 0 END) AS manual,\n       SUM(CASE WHEN Transmission = 'Automatic' THEN 1 ELSE 0 END) AS automatic\nFROM bmw_sales\nWHERE Year BETWEEN 2022 AND 2024\n  AND Model IN ('M3', 'i8', 'X3', 'X6')\nGROUP BY Model\nORDER BY sum_price DESC;`,
    },
    {
      id: 'model',
      q: {
        en: 'Which model carries the highest Sum of Price_USD across all 50,000 rows?',
        ar: 'أي موديل يحمل أعلى مجموع Price_USD عبر الصفوف الخمسين ألفًا؟',
      },
      a: {
        en: `The 7 Series at ${iso(money(topModel.price, 'en'))}, with the M3 lowest at ${iso(
          money(lastModel.price, 'en')
        )} - a ${iso('6.8%')} spread across eleven models. The 7 Series also carries the highest Sum of Sales_Volume (${iso(
          compact(topModel.volume, 'en')
        )} against ${iso(compact(lastModel.volume, 'en'))}) and the most rows (${iso(
          num(topModel.rows, loc)
        )} against ${iso(num(lastModel.rows, loc))}).`,
        ar: `الفئة السابعة بـ${iso(money(topModel.price, 'ar'))}، وM3 الأدنى بـ${iso(
          money(lastModel.price, 'ar')
        )} - فارق ${iso('٦٫٨٪')} بين أحد عشر موديلًا. وتحمل الفئة السابعة أيضًا أعلى مجموع Sales_Volume (${iso(
          compact(topModel.volume, 'ar')
        )} مقابل ${iso(compact(lastModel.volume, 'ar'))}) وأكبر عدد صفوف (${iso(
          num(topModel.rows, 'ar')
        )} مقابل ${iso(num(lastModel.rows, 'ar'))}).`,
      },
      sql: `SELECT Model,\n       COUNT(*) AS rows,\n       SUM(Price_USD) AS sum_price,\n       SUM(Sales_Volume) AS sum_volume\nFROM bmw_sales\nGROUP BY Model\nORDER BY sum_price DESC;`,
    },
    {
      id: 'recent',
      q: {
        en: 'Which model has the highest Sum of Price_USD on the 2022-2024 pages?',
        ar: 'أي موديل له أعلى مجموع Price_USD في صفحات ٢٠٢٢-٢٠٢٤؟',
      },
      a: {
        en: `The X6 at ${iso(money(dash[3].price, 'en'))}, on ${iso(num(dash[3].rows, loc))} rows - the largest row count of the four pages, against ${iso(
          num(dash[0].rows, loc)
        )} for the M3. Those four pages carry ${iso(money(fourTotal, 'en'))} of the file's ${iso(
          money(t.price, 'en')
        )}, and average listed price per row is close across them: ${iso(usd(dashAvgLow, 'en'))} to ${iso(
          usd(dashAvgHigh, 'en')
        )}. Row counts vary more (${iso('8.5%')} between the largest and smallest) than that average (${iso(
          '1.1%'
        )}), so the page order is mostly a row-count order.`,
        ar: `X6 بـ${iso(money(dash[3].price, 'ar'))} على ${iso(num(dash[3].rows, 'ar'))} صفًا - أكبر عدد صفوف بين الصفحات الأربع، مقابل ${iso(
          num(dash[0].rows, 'ar')
        )} لـM3. هذه الصفحات الأربع تحمل ${iso(money(fourTotal, 'ar'))} من أصل ${iso(
          money(t.price, 'ar')
        )} في الملف، ومتوسط سعر الصف متقارب بينها: من ${iso(usd(dashAvgLow, 'ar'))} إلى ${iso(
          usd(dashAvgHigh, 'ar')
        )}. وعدد الصفوف يتفاوت أكثر (${iso('٨٫٥٪')} بين الأكبر والأصغر) من ذلك المتوسط (${iso(
          '١٫١٪'
        )})، فترتيب الصفحات هو في معظمه ترتيب عدد صفوف.`,
      },
      sql: `SELECT Model,\n       COUNT(*) AS rows,\n       SUM(Price_USD) AS sum_price,\n       ROUND(AVG(Price_USD), 0) AS avg_price,\n       ROUND(100.0 * SUM(Price_USD) / SUM(SUM(Price_USD)) OVER (), 1) AS share_of_four\nFROM bmw_sales\nWHERE Year BETWEEN 2022 AND 2024\n  AND Model IN ('M3', 'i8', 'X3', 'X6')\nGROUP BY Model\nORDER BY sum_price DESC;`,
    },
    {
      id: 'class',
      q: {
        en: 'What separates High rows from Low rows?',
        ar: 'ما الذي يفصل الصفوف المرتفعة عن المنخفضة؟',
      },
      a: {
        en: `In this file the split is a clean cut on Sales_Volume: every one of the ${iso(
          num(t.high, 'en')
        )} High rows carries ${iso('7,000')} units or more, and every one of the ${iso(
          num(t.low, 'en')
        )} Low rows carries less, with no row breaking the rule. Listed price does not follow the label: average Price_USD is ${iso(
          usd(byClass[0].avgPrice, 'en')
        )} on Low rows and ${iso(usd(byClass[1].avgPrice, 'en'))} on High rows.`,
        ar: `في هذا الملف الفصل قطع نظيف على Sales_Volume: كل الصفوف المرتفعة وعددها ${iso(
          num(t.high, 'ar')
        )} تحمل ${iso('٧٬٠٠٠')} وحدة أو أكثر، وكل الصفوف المنخفضة وعددها ${iso(
          num(t.low, 'ar')
        )} تحمل أقل من ذلك، ولا صف يخرج عن القاعدة. أما السعر المدرج فلا يتبع التصنيف: متوسط Price_USD ${iso(
          usd(byClass[0].avgPrice, 'ar')
        )} للمنخفض و${iso(usd(byClass[1].avgPrice, 'ar'))} للمرتفع.`,
      },
      sql: `SELECT Sales_Classification,\n       COUNT(*) AS rows,\n       MIN(Sales_Volume) AS min_volume,\n       MAX(Sales_Volume) AS max_volume,\n       ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1;`,
    },
    {
      id: 'color',
      q: {
        en: 'Which colour carries the highest Sum of Price_USD and the highest Sales_Volume?',
        ar: 'أي لون يحمل أعلى مجموع Price_USD وأعلى Sales_Volume؟',
      },
      a: {
        en: `Red leads on both measures: ${iso(money(topColor.price, 'en'))} of listed price over ${iso(
          num(topColor.rows, loc)
        )} rows and ${iso(compact(topColor.volume, 'en'))} units, ahead of black at ${iso(
          money(lastColor.price, 'en')
        )} - a ${iso('2.2%')} spread on price. On the dashboard's own ${iso('2022-2024')} pages the same file puts blue on top for the X6, X3 and i8 and grey for the M3.`,
        ar: `الأحمر يتصدر المقياسين: ${iso(money(topColor.price, 'ar'))} سعرًا مدرجًا على ${iso(
          num(topColor.rows, 'ar')
        )} صفًا و${iso(compact(topColor.volume, 'ar'))} وحدة، يليه الأسود ${iso(
          money(lastColor.price, 'ar')
        )} - فارق ${iso('٢٫٢٪')} في السعر. وفي صفحات ${iso('٢٠٢٢-٢٠٢٤')} نفسها يضع الملف الأزرق في المقدمة لصفحات X6 وX3 وi8 والرمادي لـM3.`,
      },
      sql: `SELECT Color,\n       SUM(Price_USD) AS sum_price,\n       SUM(Sales_Volume) AS sum_volume,\n       COUNT(*) AS rows\nFROM bmw_sales\nGROUP BY Color\nORDER BY sum_price DESC;`,
    },
    {
      id: 'transmission',
      q: {
        en: 'How do manual and automatic rows split?',
        ar: 'كيف تنقسم الصفوف بين اليدوي والأوتوماتيك؟',
      },
      a: {
        en: `Almost evenly: ${iso(num(t.manual, 'en'))} manual rows (${iso(pc(t.manualShare))}) against ${iso(
          num(t.automatic, 'en')
        )} automatic. The balance moves page to page - the M3 page has ${iso('445')} manual and ${iso(
          '447'
        )} automatic, the X6 page ${iso('507')} and ${iso('461')}.`,
        ar: `شبه متساوٍ: ${iso(num(t.manual, 'ar'))} صفًا يدويًا (${iso(pc(t.manualShare))}) مقابل ${iso(
          num(t.automatic, 'ar')
        )} أوتوماتيك. والتوازن يتغير من صفحة لأخرى - صفحة M3 فيها ${iso('٤٤٥')} يدوي و${iso(
          '٤٤٧'
        )} أوتوماتيك، وصفحة X6 فيها ${iso('٥٠٧')} و${iso('٤٦١')}.`,
      },
      sql: `SELECT Transmission,\n       COUNT(*) AS rows,\n       SUM(Price_USD) AS sum_price,\n       SUM(Sales_Volume) AS sum_volume\nFROM bmw_sales\nGROUP BY 1;`,
    },
    {
      id: 'fuel',
      q: {
        en: 'How does Sum of Price_USD split across fuel types?',
        ar: 'كيف يتوزع مجموع Price_USD على أنواع الوقود؟',
      },
      a: {
        en: `Hybrid is highest on both measures - ${iso(money(topFuel.price, 'en'))} and ${iso(
          compact(topFuel.volume, 'en')
        )} units - and diesel lowest at ${iso(money(lastFuel.price, 'en'))} and ${iso(
          compact(lastFuel.volume, 'en')
        )}, a ${iso('3.3%')} spread on price over ${iso(num(lastFuel.rows, 'en'))} to ${iso(
          num(topFuel.rows, 'en')
        )} rows. Average listed price per row sits inside ${iso('$480')} across the four fuel types (${iso(
          usd(Math.min(...byFuel.map((f) => f.avgPrice)), 'en')
        )} to ${iso(usd(Math.max(...byFuel.map((f) => f.avgPrice)), 'en'))}).`,
        ar: `الهجين الأعلى في المقياسين - ${iso(money(topFuel.price, 'ar'))} و${iso(
          compact(topFuel.volume, 'ar')
        )} وحدة - والديزل الأدنى بـ${iso(money(lastFuel.price, 'ar'))} و${iso(
          compact(lastFuel.volume, 'ar')
        )}، بفارق ${iso('٣٫٣٪')} في السعر عبر ${iso(num(lastFuel.rows, 'ar'))} إلى ${iso(
          num(topFuel.rows, 'ar')
        )} صفًا. ومتوسط سعر الصف يبقى داخل ${iso('٤٨٠ دولارًا')} بين الأنواع الأربعة (${iso(
          usd(Math.min(...byFuel.map((f) => f.avgPrice)), 'ar')
        )} إلى ${iso(usd(Math.max(...byFuel.map((f) => f.avgPrice)), 'ar'))}).`,
      },
      sql: `SELECT Fuel_Type,\n       SUM(Price_USD) AS sum_price,\n       SUM(Sales_Volume) AS sum_volume,\n       COUNT(*) AS rows,\n       ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1\nORDER BY sum_price DESC;`,
    },
    {
      id: 'region',
      q: {
        en: 'Which region carries the highest Sum of Price_USD?',
        ar: 'أي منطقة تحمل أعلى مجموع Price_USD؟',
      },
      a: {
        en: `Asia, on both measures: ${iso(money(topRegion.price, 'en'))} and ${iso(
          compact(topRegion.volume, 'en')
        )} units, ${iso('3.4%')} ahead of Africa at ${iso(money(lastRegion.price, 'en'))}. Average listed price per row stays inside ${iso(
          '$830'
        )} across all six regions (${iso(usd(lastRegion.avgPrice, 'en'))} to ${iso(usd(topRegion.avgPrice, 'en'))}).`,
        ar: `آسيا، في المقياسين: ${iso(money(topRegion.price, 'ar'))} و${iso(
          compact(topRegion.volume, 'ar')
        )} وحدة، بفارق ${iso('٣٫٤٪')} عن أفريقيا ${iso(money(lastRegion.price, 'ar'))}. ومتوسط سعر الصف يبقى داخل ${iso(
          '٨٣٠ دولارًا'
        )} بين المناطق الست (${iso(usd(lastRegion.avgPrice, 'ar'))} إلى ${iso(usd(topRegion.avgPrice, 'ar'))}).`,
      },
      sql: `SELECT Region,\n       SUM(Price_USD) AS sum_price,\n       SUM(Sales_Volume) AS sum_volume,\n       COUNT(*) AS rows,\n       ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1\nORDER BY sum_price DESC;`,
    },
    {
      id: 'mileage',
      q: {
        en: 'Do higher-mileage rows list for less?',
        ar: 'هل تُدرج الصفوف الأعلى مسافة بسعر أقل؟',
      },
      a: {
        en: `Not in this file. Average Price_USD runs from ${iso(usd(cheapestBand.avgPrice, 'en'))} in the ${iso(
          cheapestBand.label
        )} km band to ${iso(usd(dearestBand.avgPrice, 'en'))} in ${iso(dearestBand.label)}, a spread under ${iso(
          '1%'
        )} - and the band order is not monotonic: the cheapest average is the highest-mileage band, the dearest is ${iso(
          dearestBand.label
        )}. The file shows no steady relationship between Mileage_KM and Price_USD.`,
        ar: `ليس في هذا الملف. متوسط Price_USD من ${iso(usd(cheapestBand.avgPrice, 'ar'))} في فئة ${iso(
          cheapestBand.label
        )} كم إلى ${iso(usd(dearestBand.avgPrice, 'ar'))} في فئة ${iso(
          dearestBand.label
        )}، بفارق أقل من ${iso('١٪')} - وترتيب الفئات غير مطرد: أرخص متوسط هو فئة أعلى مسافة، وأغلاها ${iso(
          dearestBand.label
        )}. ولا يُظهر الملف علاقة مطردة بين Mileage_KM وPrice_USD.`,
      },
      sql: `SELECT CASE\n         WHEN Mileage_KM < 25000 THEN 'Under 25K'\n         WHEN Mileage_KM < 50000 THEN '25-50K'\n         WHEN Mileage_KM < 100000 THEN '50-100K'\n         WHEN Mileage_KM < 150000 THEN '100-150K'\n         ELSE '150K+' END AS band,\n       COUNT(*) AS rows,\n       ROUND(AVG(Price_USD), 0) AS avg_price\nFROM bmw_sales\nGROUP BY 1\nORDER BY MIN(Mileage_KM);`,
    },
    {
      id: 'priceTrend',
      q: {
        en: 'Does the average listed price move across the years?',
        ar: 'هل يتحرك متوسط السعر المدرج عبر السنوات؟',
      },
      a: {
        en: `It stays flat. Each of the fifteen years averages between ${iso(usd(yearLow.avgPrice, 'en'))} (${iso(
          yearNum(yearLow.year, 'en')
        )}) and ${iso(usd(yearHigh.avgPrice, 'en'))} (${iso(
          yearNum(yearHigh.year, 'en')
        )}) - a band of ${iso('$1,494')} around ${iso('$75,000')} - and the yearly sums of Price_USD stay between ${iso(
          money(yearSumLow.price, 'en')
        )} and ${iso(money(yearSumHigh.price, 'en'))}. With a level this steady, a year filter changes how many rows are counted more than the price level.`,
        ar: `يبقى مسطحًا. كل سنة من الخمس عشرة يتراوح متوسطها بين ${iso(usd(yearLow.avgPrice, 'ar'))} (${iso(
          yearNum(yearLow.year, 'ar')
        )}) و${iso(usd(yearHigh.avgPrice, 'ar'))} (${iso(
          yearNum(yearHigh.year, 'ar')
        )}) - نطاق ${iso('١٤٩٤ دولارًا')} حول ${iso('٧٥٬٠٠٠')} - ومجاميع Price_USD السنوية تبقى بين ${iso(
          money(yearSumLow.price, 'ar')
        )} و${iso(money(yearSumHigh.price, 'ar'))}. ومع ثبات بهذا المستوى، يغيّر مرشح السنة عدد الصفوف المحسوبة أكثر من مستوى السعر.`,
      },
      sql: `SELECT Year,\n       ROUND(AVG(Price_USD), 0) AS avg_price,\n       SUM(Price_USD) AS sum_price,\n       COUNT(*) AS rows\nFROM bmw_sales\nGROUP BY 1\nORDER BY 1;`,
    },
  ];

  return {
    kicker: pick({en: 'Data / Explorer', ar: 'البيانات / مستكشف'}, loc),
    title: pick({en: 'Ask the BMW data', ar: 'اسأل بيانات BMW'}, loc),
    intro: pick(
      {
        en: 'The same sheet the dashboard was built from, recomputed at build time: 50,000 rows across eleven models and fifteen years. Two measures drive everything here - Price_USD, the listed price on a row, and Sales_Volume, the units on it - and every figure names the one it uses. Only group totals, averages and shares are published.',
        ar: 'نفس الملف الذي بُنيت عليه اللوحة، معاد حسابه وقت البناء: ٥٠٬٠٠٠ صف عبر أحد عشر موديلًا وخمس عشرة سنة. مقياسان يقودان كل ما هنا - Price_USD سعر الصف المدرج، وSales_Volume وحداته - وكل رقم يذكر أيهما يستخدم. ولا تُنشر إلا الإجماليات والمتوسطات والنسب.',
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
      {value: num(t.rows, loc), label: pick({en: 'Rows', ar: 'صف'}, loc)},
      {value: num(t.models, loc), label: pick({en: 'Models', ar: 'موديل'}, loc)},
      {value: money(t.price, loc), label: pick({en: 'Sum of Price_USD', ar: 'مجموع Price_USD'}, loc)},
      {value: compact(t.volume, loc), label: pick({en: 'Sum of Sales_Volume', ar: 'مجموع Sales_Volume'}, loc)},
    ],
    charts: [
      {
        title: pick({en: 'Sum of Price_USD by model', ar: 'مجموع Price_USD حسب الموديل'}, loc),
        items: byModel.map((m) => ({name: m.name, value: millions(m.price), label: money(m.price, loc)})),
      },
      {
        title: pick({en: 'Sum of Price_USD by colour', ar: 'مجموع Price_USD حسب اللون'}, loc),
        items: byColor.map((c) => ({name: c.label, value: millions(c.price), label: money(c.price, loc)})),
      },
      {
        title: pick({en: 'Sum of Price_USD by region', ar: 'مجموع Price_USD حسب المنطقة'}, loc),
        items: byRegion.map((r) => ({name: r.label, value: millions(r.price), label: money(r.price, loc)})),
      },
      {
        title: pick({en: 'Sum of Price_USD by fuel type', ar: 'مجموع Price_USD حسب نوع الوقود'}, loc),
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
        en: 'Data: BMW car sales records by Ahmed Mohamed Ibrahim, supplied as a single Excel sheet. Sums, averages and shares computed at build time from the same 50,000 rows behind the Power BI report. Price_USD is the listed price on a row; Sales_Volume is the units on it - neither is revenue.',
        ar: 'البيانات: سجلات مبيعات BMW لأحمد محمد إبراهيم، موردة كملف Excel واحد. المجاميع والمتوسطات والنسب محسوبة وقت البناء من نفس الصفوف الخمسين ألفًا وراء تقرير Power BI. Price_USD سعر الصف المدرج، وSales_Volume وحداته - ولا يمثل أي منهما إيرادًا.',
      },
      loc
    ),
  };
}
