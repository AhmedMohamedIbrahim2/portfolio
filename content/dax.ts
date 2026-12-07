/**
 * DAX measures in the Car Sales report.
 *
 * Names are recovered from the report layout inside his own PBIX (file-038de08d.bin):
 * every visual's prototypeQuery references them. The model itself is stored compressed,
 * so the measure expressions cannot be read here - each description says what the name
 * and the fields it uses show it computes, and nothing more.
 */

export type LocalText = {en: string; ar: string};

export type DaxMeasure = {
  name: string;
  group: LocalText;
  desc: LocalText;
};

export const daxGroups: LocalText[] = [
  {en: 'Year to date', ar: 'من بداية السنة'},
  {en: 'Month to date', ar: 'من بداية الشهر'},
  {en: 'Year on year', ar: 'مقارنة سنوية'},
  {en: 'Card deltas', ar: 'فروق البطاقات'},
  {en: 'Formatting and chart helpers', ar: 'التنسيق ومساعدة الرسوم'},
];

export const daxMeasures: DaxMeasure[] = [
  {
    name: 'YTD Total Sales',
    group: daxGroups[0],
    desc: {
      en: 'Adds up Price ($) from the first of January of the selected year to the selected date. Drives the $371.2M headline.',
      ar: 'يجمع عمود Price ($) من أول يناير للسنة المختارة حتى التاريخ المحدد، وهو مصدر رقم ٣٧١٫٢ مليون دولار.',
    },
  },
  {
    name: 'YTD Avg Price',
    group: daxGroups[0],
    desc: {
      en: 'Averages Price ($) over the same year-to-date window, so the average moves with the year and not just the page filter.',
      ar: 'يحسب متوسط Price ($) على نفس نافذة السنة حتى التاريخ، فيتحرك المتوسط مع السنة لا مع فلتر الصفحة فقط.',
    },
  },
  {
    name: 'YTD Cars Sold',
    group: daxGroups[0],
    desc: {
      en: 'Counts Car_id over the year to date. The 13.3K on the Overview page.',
      ar: 'يعدّ Car_id من بداية السنة حتى التاريخ، وهو رقم ١٣٫٣ ألف في صفحة النظرة العامة.',
    },
  },
  {
    name: 'MTD KPI',
    group: daxGroups[1],
    desc: {
      en: 'The same total, but from the first of the selected month: $54.28M on the card under the headline.',
      ar: 'نفس الإجمالي لكن من أول الشهر المحدد: ٥٤٫٢٨ مليون دولار في البطاقة أسفل الرقم الرئيسي.',
    },
  },
  {
    name: 'MTD Avg Price KPI',
    group: daxGroups[1],
    desc: {
      en: 'Average Price ($) month to date: $28.26K on the card.',
      ar: 'متوسط Price ($) من بداية الشهر: ٢٨٫٢٦ ألف دولار في البطاقة.',
    },
  },
  {
    name: 'MTD Cars Sold KPI',
    group: daxGroups[1],
    desc: {
      en: 'Units sold month to date: 1.92K on the card.',
      ar: 'الوحدات المباعة من بداية الشهر: ١٫٩٢ ألف في البطاقة.',
    },
  },
  {
    name: 'YoY Sales Growth',
    group: daxGroups[2],
    desc: {
      en: 'Compares YTD Total Sales with the same window a year earlier and returns a percentage: +23.59% on the card.',
      ar: 'يقارن إجمالي المبيعات من بداية السنة بنفس النافذة قبل عام ويعيد نسبة: +٢٣٫٥٩٪ في البطاقة.',
    },
  },
  {
    name: 'YoY Car Sold Growth',
    group: daxGroups[2],
    desc: {
      en: 'The same comparison for units sold: +19.73% on the card.',
      ar: 'نفس المقارنة للوحدات المباعة: +١٩٫٧٣٪ في البطاقة.',
    },
  },
  {
    name: 'YoY Avg Price Growth',
    group: daxGroups[2],
    desc: {
      en: 'The same comparison for average price: -0.79%, the only negative of the three.',
      ar: 'نفس المقارنة لمتوسط السعر: -٠٫٧٩٪، وهو السالب الوحيد بين الثلاثة.',
    },
  },
  {
    name: 'Sales Difference',
    group: daxGroups[3],
    desc: {
      en: 'The absolute change behind the growth percentage, so the card can show the move as well as the rate.',
      ar: 'التغير المطلق وراء نسبة النمو، لتظهر البطاقة الحركة بجانب النسبة.',
    },
  },
  {
    name: 'Avg Price Diff',
    group: daxGroups[3],
    desc: {
      en: 'The same delta for average price, in currency rather than percent.',
      ar: 'نفس الفرق لمتوسط السعر، بالعملة لا بالنسبة.',
    },
  },
  {
    name: 'Cars Sold Diff',
    group: daxGroups[3],
    desc: {
      en: 'The same delta for units sold.',
      ar: 'نفس الفرق للوحدات المباعة.',
    },
  },
  {
    name: 'Sales Diff Colour',
    group: daxGroups[4],
    desc: {
      en: 'Returns the colour for the sales delta, so a fall shows red and a rise green - the red -0.79% on the card comes from this.',
      ar: 'يعيد لون فرق المبيعات، فيظهر الانخفاض أحمر والارتفاع أخضر - والـ-٠٫٧٩٪ الحمراء في البطاقة من هنا.',
    },
  },
  {
    name: 'Avg Diff Colour',
    group: daxGroups[4],
    desc: {
      en: 'The same colour logic for the average price delta.',
      ar: 'نفس منطق اللون لفرق متوسط السعر.',
    },
  },
  {
    name: 'Cars Sold Colour',
    group: daxGroups[4],
    desc: {
      en: 'The same colour logic for the units delta.',
      ar: 'نفس منطق اللون لفرق الوحدات.',
    },
  },
  {
    name: 'Max Point',
    group: daxGroups[4],
    desc: {
      en: 'Finds the highest value in the weekly sales trend so the chart can label the peak - the 14.9M callout on the trend line.',
      ar: 'يجد أعلى قيمة في اتجاه المبيعات الأسبوعي ليضع الرسم علامة على الذروة - وهو وسم ١٤٫٩ مليون على خط الاتجاه.',
    },
  },
];

export const daxNote: LocalText = {
  en: 'Measure names come from the report layout inside his PBIX; the model is stored compressed, so the expressions themselves are not reproduced here. The weekly trend reads from a Calendar Table with a Week column, and the sales figures read from the car_data table: Price ($), Date, Car_id, Company, Model, Body Style, Color, Engine, Transmission, Dealer_Name and Dealer_Region.',
  ar: 'أسماء المقاييس مأخوذة من تخطيط التقرير داخل ملف PBIX الخاص به؛ أما النموذج فمخزّن مضغوطًا، لذا لا تُعرض التعبيرات نفسها هنا. الاتجاه الأسبوعي يقرأ من جدول Calendar Table بعمود Week، والأرقام تقرأ من جدول car_data: Price ($) وDate وCar_id وCompany وModel وBody Style وColor وEngine وTransmission وDealer_Name وDealer_Region.',
};
