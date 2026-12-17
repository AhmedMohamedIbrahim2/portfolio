export type LocalText = {en: string; ar: string};

export type Project = {
  slug: string;
  index: string;
  year: string;
  title: LocalText;
  tagline: LocalText;
  tools: string[];
  fact: LocalText;
  context: LocalText;
  approach: LocalText[];
  outcome: LocalText[];
  repo?: string;
  kaggle?: string;
  shots?: string[];
  /** caption under each shot, same order as shots */
  shotCaptions?: LocalText[];
  stats?: {value: LocalText; label: LocalText}[];
  chart: 'bars' | 'donut' | 'line' | 'kpi';
  /** hide the decorative trend chart on the case page until real numbers exist */
  hideChart?: boolean;
  chartData: {label: string; value: number}[];
};

export const projects: Project[] = [
  {
    slug: 'sales-analytics-dashboard',
    repo: 'https://github.com/AhmedMohamedIbrahim2/sales-analytics-dashboard',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/sales-dataset',
    shots: ['/media/projects/sales-1.png', '/media/projects/sales-2.png', '/media/projects/sales-3.png', '/media/projects/sales-4.png', '/media/projects/sales-5.png'],
    stats: [
      {value: {en: '90.58M', ar: '٩٠٫٥٨ مليون'}, label: {en: 'total sales analyzed', ar: 'إجمالي المبيعات المحللة'}},
      {value: {en: '49.5K', ar: '٤٩٫٥ ألف'}, label: {en: 'transactions modeled', ar: 'معاملة في النموذج'}},
      {value: {en: '~96%', ar: '~٩٦٪'}, label: {en: 'of revenue from Electronics & Home Appliances', ar: 'من الإيرادات من الإلكترونيات والأجهزة المنزلية'}},
    ],
    index: '01',
    year: '2024',
    title: {en: 'Sales Analytics Dashboard', ar: 'لوحة تحليلات المبيعات'},
    tagline: {
      en: 'A four-page Power BI report on a star-schema model, built for exploration.',
      ar: 'تقرير Power BI من أربع صفحات مبني على نموذج مخطط نجمي، مصمم للاستكشاف.',
    },
    tools: ['Power BI', 'Power Query', 'DAX'],
    fact: {en: '90.58M sales · 49.5K orders', ar: '٩٠٫٥٨ مليون مبيعات · ٤٩٫٥ ألف طلب'},
    context: {
      en: 'Sales data lived in flat tables that were hard to slice. The goal: a report a manager can open and answer questions from in seconds, not hours.',
      ar: 'كانت بيانات المبيعات موجودة في جداول مسطحة يصعب تقطيعها. الهدف: تقرير يفتحه المدير ويجيب على أسئلته في ثوانٍ، لا ساعات.',
    },
    approach: [
      {en: 'Modeled a star schema: one sales fact table with Date, Product, Category, Sub-Category, Country, Customer and Location dimensions.', ar: 'بنيت مخططًا نجميًا: جدول حقائق للمبيعات مع أبعاد للتاريخ والمنتج والفئة والفئة الفرعية والدولة والعميل والموقع.'},
      {en: 'Designed four pages (Home, Sales Overview, Product, Customer) with navigation buttons, slicers and a bookmark-driven slide-out filter panel.', ar: 'صممت أربع صفحات (الرئيسية، نظرة المبيعات، المنتج، العميل) مع أزرار تنقل ومقسمات ولوحة فلترة منزلقة بالإشارات المرجعية.'},
      {en: 'Fixed mixed data-type issues in Power Query and formatted KPI cards for full-value and millions display.', ar: 'عالجت مشاكل أنواع البيانات المختلطة في Power Query ونسّقت بطاقات مؤشرات الأداء لعرض القيم الكاملة والملايين.'},
    ],
    outcome: [
      {en: 'A single report replaced several static exports; filtering by country, product or period happens in one click.', ar: 'حل تقرير واحد محل عدة ملفات ثابتة؛ وأصبحت الفلترة حسب الدولة أو المنتج أو الفترة بضغطة واحدة.'},
      {en: 'Electronics and Home Appliances drove about 96% of the 90.58M in total sales analyzed.', ar: 'شكّلت الإلكترونيات والأجهزة المنزلية نحو ٩٦٪ من إجمالي المبيعات البالغ ٩٠٫٥٨ مليون.'},
    ],
    chart: 'bars',
    chartData: [
      {label: 'Q1', value: 42},
      {label: 'Q2', value: 68},
      {label: 'Q3', value: 55},
      {label: 'Q4', value: 91},
    ],
  },
  {
    slug: 'bmw-car-sales-dashboard',
    repo: 'https://github.com/AhmedMohamedIbrahim2/bmw-car-sales-dashboard',
    shots: ['/media/projects/bmw-1.png', '/media/projects/bmw-2.png', '/media/projects/bmw-3.png', '/media/projects/bmw-4.png', '/media/projects/bmw-5.png'],
    stats: [
      {value: {en: '50,000', ar: '٥٠٬٠٠٠'}, label: {en: 'rows cleaned & modeled', ar: 'صف تم تنظيفه ونمذجته'}},
      {value: {en: '4', ar: '٤'}, label: {en: 'model pages (M3, i8, X3, X6)', ar: 'صفحات للموديلات (M3 وi8 وX3 وX6)'}},
      {value: {en: '72.97M', ar: '٧٢٫٩٧ مليون'}, label: {en: 'highest Sum of Price_USD (X6)', ar: 'أعلى مجموع Price_USD (X6)'}},
    ],
    index: '02',
    year: '2024',
    title: {en: 'BMW Car Sales Dashboard', ar: 'لوحة مبيعات سيارات BMW'},
    tagline: {
      en: 'A landing page plus one page per model, with clean data underneath.',
      ar: 'صفحة رئيسية وصفحة لكل موديل، وبيانات نظيفة في الأساس.',
    },
    tools: ['Power BI', 'Excel'],
    fact: {en: '50,000 rows · 4 model pages', ar: '٥٠ ألف صف · ٤ صفحات موديلات'},
    context: {
      en: 'BMW sales records (2022-2024) came with mixed-type fields and inconsistent formats that made quick analysis unreliable.',
      ar: 'جاءت سجلات مبيعات BMW (2022-2024) بحقول مختلطة الأنواع وصيغ غير متسقة جعلت التحليل السريع غير موثوق.',
    },
    approach: [
      {en: 'Built a landing page plus one page per model (M3, i8, X3, X6) with year slicers, KPI cards, a transmission-type donut chart and a sales-by-color bar chart.', ar: 'بنيت صفحة رئيسية وصفحة لكل موديل (M3 وi8 وX3 وX6) مع مقسمات للسنة وبطاقات مؤشرات ورسم دائري لنوع ناقل الحركة ورسم شريطي للمبيعات حسب اللون.'},
      {en: 'Cleaned mixed-type fields such as engine size in Power Query to keep figures accurate.', ar: 'نظّفت الحقول مختلطة الأنواع مثل حجم المحرك في Power Query للحفاظ على دقة الأرقام.'},
    ],
    outcome: [
      {en: 'Model-level comparison became a one-page read instead of a spreadsheet exercise.', ar: 'أصبحت المقارنة بين الموديلات قراءة صفحة واحدة بدلًا من تمرين في الجداول.'},
      {en: 'On the 2022-2024 pages the X6 carried the highest Sum of Price_USD at 72.97M, ahead of the X3, i8 and M3; blue carried the highest colour total on the X6, X3 and i8 pages, grey on the M3.', ar: 'في صفحات ٢٠٢٢-٢٠٢٤ حمل X6 أعلى مجموع Price_USD بـ72.97 مليون، يليه X3 وi8 وM3؛ وكان الأزرق أعلى مجموع لون في صفحات X6 وX3 وi8، والرمادي في صفحة M3.'},
    ],
    chart: 'donut',
    chartData: [
      {label: 'M3', value: 24},
      {label: 'i8', value: 25},
      {label: 'X3', value: 25},
      {label: 'X6', value: 26},
    ],
  },
  {
    slug: 'bike-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/bike-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/bike-sales-dataset',
    shots: ['/media/projects/bike-1.png'],
    shotCaptions: [{en: 'Bike Sales Dashboard', ar: 'لوحة مبيعات الدراجات'}],
    stats: [
      {value: {en: '1,000', ar: '١٬٠٠٠'}, label: {en: 'buyers analysed', ar: 'مشترٍ تم تحليلهم'}},
      {value: {en: '48.1%', ar: '٤٨٫١٪'}, label: {en: 'bought a bike', ar: 'اشتروا دراجة'}},
      {value: {en: '54.6%', ar: '٥٤٫٦٪'}, label: {en: 'conversion, Middle Age buyers', ar: 'نسبة الشراء بين متوسطي العمر'}},
    ],
    index: '03',
    year: '2023',
    title: {en: 'Bike Sales Analysis', ar: 'تحليل مبيعات الدراجات'},
    tagline: {
      en: 'Customer demographics turned into pricing and marketing recommendations.',
      ar: 'تحويل بيانات demographics العملاء إلى توصيات للتسعير والتسويق.',
    },
    tools: ['Excel', 'SQL', 'Tableau'],
    fact: {en: 'Buyer demographics · 12 attributes', ar: 'ديموجرافيا المشترين · ١٢ خاصية'},
    context: {
      en: 'A bike retailer wanted to know who actually buys, and why some regions underperform.',
      ar: 'أراد متجر دراجات معرفة من يشتري فعلًا، ولماذا تتأخر بعض المناطق في الأداء.',
    },
    approach: [
      {en: 'Analyzed customer demographics and purchasing behavior with SQL queries and Excel models.', ar: 'حللت بيانات demographics العملاء وسلوك الشراء باستعلامات SQL ونماذج Excel.'},
      {en: 'Identified high-value customer segments based on income and lifestyle.', ar: 'حدّدت شرائح العملاء الأعلى قيمة بناءً على الدخل ونمط الحياة.'},
      {en: 'Built Tableau dashboards to visualize regional performance and sales trends.', ar: 'بنيت لوحات Tableau لعرض الأداء الإقليمي واتجاهات المبيعات.'},
    ],
    outcome: [
      {en: 'Commute distance is the sharpest split in the file: buyers riding 2-5 miles convert at 58.6%, while those over 10 miles convert at 29.7%.', ar: 'مسافة التنقل أوضح فرق في الملف: من يتنقلون ٢-٥ أميال يشترون بنسبة ٥٨٫٦٪، ومن يتجاوزون ١٠ أميال بنسبة ٢٩٫٧٪.'},
      {en: 'Middle Age buyers convert at 54.6% against 31.2% for older buyers, and singles at 54.1% against 42.9% for married couples.', ar: 'متوسطو العمر يشترون بنسبة ٥٤٫٦٪ مقابل ٣١٫٢٪ لكبار السن، والعزّاب ٥٤٫١٪ مقابل ٤٢٫٩٪ للمتزوجين.'},
      {en: 'Buyers earn about $3.1K more on average than those who walked away, but gender barely moves the rate: 48.9% against 47.4%.', ar: 'متوسط دخل من اشتروا أعلى بنحو ٣٫١ ألف دولار، أما النوع فبالكاد يغيّر النسبة: ٤٨٫٩٪ مقابل ٤٧٫٤٪.'},
    ],
    chart: 'bars',
    chartData: [
      {label: 'Teen', value: 35.5},
      {label: 'Middle', value: 54.6},
      {label: 'Older', value: 31.2},
    ],
  },
  {
    slug: 'coffee-shop-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/coffee-shop-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/coffee-shop-sales-dataset',
    shots: ['/media/projects/coffee-1.png'],
    shotCaptions: [{en: 'Coffee Sales Dashboard', ar: 'لوحة مبيعات القهوة'}],
    index: '04',
    year: '2023',
    stats: [
      {value: {en: '$34.8K', ar: '٣٤٫٨ ألف$'}, label: {en: 'coffee sales, 2019-2022', ar: 'مبيعات قهوة، ٢٠١٩-٢٠٢٢'}},
      {value: {en: '758', ar: '٧٥٨'}, label: {en: 'orders across four years', ar: 'طلبًا عبر أربع سنوات'}},
      {value: {en: '79.2%', ar: '٧٩٫٢٪'}, label: {en: 'of sales from the US', ar: 'من المبيعات من الولايات المتحدة'}},
    ],
    title: {en: 'Coffee Shop Sales Analysis', ar: 'تحليل مبيعات مقهى'},
    tagline: {
      en: 'Four years of coffee orders turned into one dashboard, from country mix to roast and bag size.',
      ar: 'أربع سنوات من طلبات القهوة في لوحة واحدة، من مزيج الدول إلى التحميص وحجم الكيس.',
    },
    tools: ['Excel', 'Pivot Tables', 'Dashboard Design'],
    fact: {en: '794 order lines · 3 countries · 2019-2022', ar: '٧٩٤ سطر طلب · ٣ دول · ٢٠١٩-٢٠٢٢'},
    context: {
      en: 'Four years of coffee orders across the United States, Ireland and the United Kingdom, with no single view of which country, roast or bag size actually carries the shop.',
      ar: 'أربع سنوات من طلبات القهوة في الولايات المتحدة وأيرلندا والمملكة المتحدة، دون رؤية واحدة لأي دولة أو تحميص أو حجم كيس يحمل المتجر فعلًا.',
    },
    approach: [
      {en: 'Cleaned 794 order lines and joined them to the product table for unit price, price per 100g and unit profit.', ar: 'نظّفت ٧٩٤ سطر طلب وربطتها بجدول المنتجات لسعر الوحدة وسعر ١٠٠ جرام وربح الوحدة.'},
      {en: 'Built pivot tables for sales by year, month, country, coffee type, roast and bag size.', ar: 'بنيت جداول محورية للمبيعات حسب السنة والشهر والدولة ونوع القهوة والتحميص وحجم الكيس.'},
      {en: 'Assembled one Excel dashboard with slicers for month, roast, size and loyalty card, a country bar chart and a top-five customer chart.', ar: 'جمّعت لوحة Excel واحدة بمقاطع تصفية للشهر والتحميص والحجم وبطاقة الولاء، مع رسم أعمدة للدول ورسم لأعلى خمسة عملاء.'},
    ],
    outcome: [
      {en: 'The US carries 79.2% of sales ($27,541) against Ireland at 13.4% and the UK at 7.5%, and average order values sit within $3 of each other, so no market needs its own price list.', ar: 'الولايات المتحدة تحمل ٧٩٫٢٪ من المبيعات (٢٧٬٥٤١ دولارًا) مقابل أيرلندا ١٣٫٤٪ والمملكة المتحدة ٧٫٥٪، ومتوسطات الطلب متقاربة داخل ٣ دولارات، فلا يحتاج أي سوق قائمة أسعار خاصة.'},
      {en: 'Big bags are the business: 2.5 kg takes 50.6% of sales while the 0.2 kg bag takes 7.8%, and the price per 100g falls from $1.87 to $1.13 between them.', ar: 'الأكياس الكبيرة هي العمل: ٢٫٥ كجم تستحوذ على ٥٠٫٦٪ من المبيعات و٠٫٢ كجم على ٧٫٨٪ فقط، وسعر ١٠٠ جرام ينخفض من ١٫٨٧ إلى ١٫١٣ دولار بينهما.'},
      {en: 'Sales grew three years running to $10,661 in 2021 (+10.1%); the 2022 figure is a part year, not a decline. Loyalty card holders place 45.8% of sales but at a smaller average order ($43.66 against $47.97).', ar: 'نمت المبيعات ثلاثة أعوام متتالية إلى ١٠٬٦٦١ دولارًا في ٢٠٢١ (+١٠٫١٪)؛ ورقم ٢٠٢٢ يخص جزءًا من العام لا تراجعًا. حاملو بطاقة الولاء يقومون بـ٤٥٫٨٪ من المبيعات لكن بمتوسط طلب أصغر (٤٣٫٦٦ مقابل ٤٧٫٩٧ دولارًا).'},
    ],
    chart: 'bars',
    chartData: [
      {label: 'US', value: 79.2},
      {label: 'Ireland', value: 13.4},
      {label: 'UK', value: 7.5},
    ],
  },
  {
    slug: 'car-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/car-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/car-sales-dashboard',
    shots: ['/media/projects/car-sales-overview.png', '/media/projects/car-sales-details.png'],
    shotCaptions: [
      {en: 'Car Sales - Overview', ar: 'مبيعات السيارات - نظرة عامة'},
      {en: 'Car Sales - Details', ar: 'مبيعات السيارات - التفاصيل'},
    ],
    stats: [
      {value: {en: '$371.2M', ar: '٣٧١٫٢ مليون$'}, label: {en: 'YTD total sales', ar: 'إجمالي المبيعات السنوية'}},
      {value: {en: '13.3K', ar: '١٣٫٣ ألف'}, label: {en: 'cars sold YTD', ar: 'سيارة مباعة هذا العام'}},
      {value: {en: '+23.59%', ar: '+٢٣٫٥٩٪'}, label: {en: 'sales growth YoY', ar: 'نمو المبيعات السنوي'}},
    ],
    index: '05',
    year: '2026',
    title: {en: 'Car Sales Analysis', ar: 'تحليل مبيعات السيارات'},
    tagline: {
      en: 'A two-page Power BI report tracking $371M in YTD sales across brands, dealers and regions.',
      ar: 'تقرير Power BI من صفحتين يتتبع ٣٧١ مليون دولار من المبيعات السنوية عبر العلامات والموزعين والمناطق.',
    },
    tools: ['Power BI', 'DAX', 'Power Query'],
    fact: {en: '$371.2M YTD sales · 13.3K cars sold', ar: '٣٧١٫٢ مليون دولار مبيعات سنوية · ١٣٫٣ ألف سيارة'},
    context: {
      en: 'A 23,906-row car sales dataset covering dealers, brands, body styles and regions, with no single view of how the year is actually going.',
      ar: 'مجموعة بيانات مبيعات سيارات من ٢٣٬٩٠٦ صفوف تغطي الموزعين والعلامات وأنواع الهيكل والمناطق، دون رؤية موحدة لأداء العام.',
    },
    approach: [
      {en: 'Built an Overview page with YTD KPI cards (total sales, average price, cars sold) showing MoM and YoY deltas, a weekly sales trend, body-style and color donuts, a dealer-region map and a company performance table.', ar: 'بنيت صفحة نظرة عامة ببطاقات مؤشرات سنوية (إجمالي المبيعات، متوسط السعر، السيارات المباعة) مع فروق شهرية وسنوية، واتجاه أسبوعي للمبيعات، ورسوم دائرية لنوع الهيكل واللون، وخريطة لمناطق الموزعين، وجدول أداء للشركات.'},
      {en: 'Added a Details page with the full transaction table, kept consistent with the same KPI cards and global filters for body style, dealer, transmission and engine.', ar: 'أضفت صفحة تفاصيل بجدول المعاملات الكامل، متسقة مع نفس بطاقات المؤشرات وفلاتر عامة لنوع الهيكل والموزع وناقل الحركة والمحرك.'},
      {en: 'Wrote DAX time-intelligence measures (TOTALYTD, TOTALMTD, SAMEPERIODLASTYEAR) on a dark, card-based layout.', ar: 'كتبت مقاييس DAX للحسابات الزمنية (TOTALYTD وTOTALMTD وSAMEPERIODLASTYEAR) على تصميم داكن ببطاقات.'},
    ],
    outcome: [
      {en: 'YTD sales of $371.2M and 13.3K cars sold, up 23.59% and 19.73% year over year, readable at a glance from the first page.', ar: 'مبيعات سنوية بقيمة ٣٧١٫٢ مليون دولار و١٣٫٣ ألف سيارة مباعة، بنمو ٢٣٫٥٩٪ و١٩٫٧٣٪ عن العام السابق، تظهر بوضوح من الصفحة الأولى.'},
      {en: 'Chevrolet leads company sales with 1,043 cars and $27.1M, ahead of Dodge and Ford.', ar: 'تتصدر شيفروليه مبيعات الشركات بـ١٬٠٤٣ سيارة و٢٧٫١ مليون دولار، متقدمة على دودج وفورد.'},
    ],
    chart: 'bars',
    chartData: [
      {label: 'Chevy', value: 1043},
      {label: 'Dodge', value: 949},
      {label: 'Ford', value: 886},
      {label: 'Chrysler', value: 618},
    ],
  },
  {
    slug: 'pizza-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/pizza-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/pizza-sales-dataset',
    shots: ['/media/projects/pizza-1.png'],
    shotCaptions: [{en: 'Pizza Sales Dashboard', ar: 'لوحة مبيعات البيتزا'}],
    stats: [
      {value: {en: '$817,860', ar: '٨١٧٬٨٦٠$'}, label: {en: 'total revenue', ar: 'إجمالي الإيرادات'}},
      {value: {en: '21,350', ar: '٢١٬٣٥٠'}, label: {en: 'orders analyzed', ar: 'طلب تم تحليله'}},
      {value: {en: '$38.31', ar: '٣٨٫٣١$'}, label: {en: 'average order value', ar: 'متوسط قيمة الطلب'}},
    ],
    index: '06',
    year: '2026',
    title: {en: 'Pizza Sales Analysis', ar: 'تحليل مبيعات البيتزا'},
    tagline: {
      en: 'SQL under the hood, an Excel dashboard on top, tracking $817K in pizza revenue.',
      ar: 'استعلامات SQL في الأساس ولوحة Excel في الواجهة، لتتبع ٨١٧ ألف دولار من إيرادات البيتزا.',
    },
    tools: ['Excel', 'SQL'],
    fact: {en: '$817K revenue · 21,350 orders', ar: '٨١٧ ألف دولار إيرادات · ٢١٬٣٥٠ طلبًا'},
    context: {
      en: 'A pizza chain order history held answers about when customers buy and what they prefer, but only as raw transactions.',
      ar: 'كان سجل طلبات سلسلة بيتزا يحمل إجابات عن مواعيد الشراء وتفضيلات العملاء، لكن في صورة معاملات خام فقط.',
    },
    approach: [
      {en: 'Aggregated revenue, orders and quantities with SQL, then built an interactive Excel dashboard with KPI cards and a timeline slicer.', ar: 'جمّعت الإيرادات والطلبات والكميات باستعلامات SQL، ثم بنيت لوحة Excel تفاعلية ببطاقات مؤشرات وشريط تصفية زمني.'},
      {en: 'Charted daily and hourly order trends, sales by category and size, and the top and bottom five sellers.', ar: 'رسمت اتجاهات الطلبات اليومية والساعية، والمبيعات حسب الفئة والحجم، وأفضل وأسوأ خمسة منتجات مبيعًا.'},
    ],
    outcome: [
      {en: 'Orders peak on Friday and Saturday evenings, with the busiest hours from 12-1pm and 4-8pm.', ar: 'تبلغ الطلبات ذروتها مساء الجمعة والسبت، وأكثر الساعات ازدحامًا من ١٢-١ ظهرًا ومن ٤-٨ مساءً.'},
      {en: 'The Classic Deluxe is the best seller (2,453 pizzas) while the Brie Carre sits at the bottom (490), a clear target for menu and promo decisions.', ar: 'كلاسيك ديلوكس هي الأعلى مبيعًا (٢٬٤٥٣ بيتزا) بينما بري كاريه في القاع (٤٩٠)، ما يعطي هدفًا واضحًا لقرارات القائمة والعروض.'},
    ],
    chart: 'donut',
    chartData: [
      {label: 'Large', value: 45.9},
      {label: 'Medium', value: 30.5},
      {label: 'Regular', value: 21.8},
      {label: 'X-Large', value: 1.7},
    ],
  },
  {
    slug: 'sales-dashboard',
    shots: ['/media/projects/superstore-1.png'],
    shotCaptions: [{en: 'Sales Dashboard', ar: 'لوحة المبيعات'}],
    index: '07',
    year: '2025',
    title: {en: 'Sales Dashboard', ar: 'لوحة المبيعات'},
    tagline: {
      en: 'Four years of US retail sales, and the discount policy the margin exposed.',
      ar: 'أربع سنوات من مبيعات التجزئة في الولايات المتحدة، وسياسة الخصم التي كشفها الهامش.',
    },
    tools: ['Excel', 'Pivot Tables', 'Dashboard Design'],
    fact: {en: '9,994 order lines · $2.30M sales · $286K profit', ar: '٩٬٩٩٤ سطر طلب · ٢٫٣٠ مليون دولار مبيعات · ٢٨٦ ألف دولار ربح'},
    context: {
      en: 'A US retailer with four years of orders across three categories, four regions and three customer segments, and no view of which products and discounts actually make money.',
      ar: 'تاجر تجزئة أمريكي لديه أربع سنوات من الطلبات عبر ثلاث فئات وأربع مناطق وثلاث شرائح عملاء، دون رؤية لأي المنتجات والخصومات تصنع الربح فعلًا.',
    },
    approach: [
      {en: 'Cleaned 9,994 order lines, joined the returns table to the orders and derived delivery duration, margin and discount bands.', ar: 'نظّفت ٩٬٩٩٤ سطر طلب، وربطت جدول المرتجعات بالطلبات، واستخرجت مدة التوصيل والهامش وشرائح الخصم.'},
      {en: 'Built pivot views by category, sub-category, region, state, segment, ship mode and year, with profit and margin beside sales.', ar: 'بنيت جداول محورية حسب الفئة والفئة الفرعية والمنطقة والولاية والشريحة وطريقة الشحن والسنة، مع الربح والهامش بجانب المبيعات.'},
      {en: 'Wrote the analysis up in the Company X report: where the margin leaks, which states lose money, and what the discount ladder costs.', ar: 'كتبت التحليل في تقرير Company X: أين يتسرب الهامش، وأي الولايات تخسر، وما تكلفة سلّم الخصومات.'},
    ],
    outcome: [
      {en: 'Furniture turns $742K of sales into $18.5K of profit, a 2.5% margin, against 17.4% for Technology - and Tables alone lose $17.7K.', ar: 'الأثاث يحوّل ٧٤٢ ألف دولار مبيعات إلى ١٨٫٥ ألف دولار ربحًا، أي هامش ٢٫٥٪، مقابل ١٧٫٤٪ للتقنية - والطاولات وحدها تخسر ١٧٫٧ ألف دولار.'},
      {en: 'Discounts above 20% destroy value: the 21-40% band runs at a negative margin and anything over 40% turns $350K of sales into a $99.6K loss.', ar: 'الخصومات فوق ٢٠٪ تهدر القيمة: شريحة ٢١-٤٠٪ بهامش سالب، وما يتجاوز ٤٠٪ يحوّل ٣٥٠ ألف دولار مبيعات إلى خسارة ٩٩٫٦ ألف دولار.'},
      {en: 'Texas is the clearest example: $170K of sales and a $25.7K loss, while California returns $76.4K of profit. 5.9% of orders came back, most of them Technology.', ar: 'تكساس أوضح مثال: ١٧٠ ألف دولار مبيعات وخسارة ٢٥٫٧ ألف دولار، بينما تعيد كاليفورنيا ٧٦٫٤ ألف دولار ربحًا. و٥٫٩٪ من الطلبات رجعت، وأكثرها من التقنية.'},
    ],
    chart: 'bars',
    chartData: [
      {label: 'Technology', value: 17.4},
      {label: 'Office Supplies', value: 17.0},
      {label: 'Furniture', value: 2.5},
    ],
  },
];
