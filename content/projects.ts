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
      {value: {en: '72.97M', ar: '٧٢٫٩٧ مليون'}, label: {en: 'top model total value (X6)', ar: 'أعلى قيمة لموديل (X6)'}},
    ],
    index: '02',
    year: '2024',
    title: {en: 'BMW Car Sales Dashboard', ar: 'لوحة مبيعات سيارات BMW'},
    tagline: {
      en: 'A landing page plus one page per model, with clean data underneath.',
      ar: 'صفحة رئيسية وصفحة لكل موديل، وبيانات نظيفة في الأساس.',
    },
    tools: ['Power BI', 'Excel'],
    fact: {en: '50,000 rows · 4 models', ar: '٥٠ ألف صف · ٤ موديلات'},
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
      {en: 'The X6 led total price value at 72.97M, ahead of the X3, i8 and M3; blue topped sales for the X6, X3 and i8, grey for the M3.', ar: 'تصدّر X6 إجمالي قيمة المبيعات بـ72.97 مليون، يليه X3 وi8 وM3؛ وكان الأزرق الأعلى مبيعًا لـX6 وX3 وi8، والرمادي لـM3.'},
    ],
    chart: 'donut',
    chartData: [
      {label: 'M3', value: 31},
      {label: 'i8', value: 22},
      {label: 'X3', value: 27},
      {label: 'X6', value: 20},
    ],
  },
  {
    slug: 'bike-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/bike-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/bike-sales-dataset',
    shots: ['/media/projects/bike-1.png'],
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
    index: '04',
    year: '2023',
    stats: [
      {value: {en: '149K', ar: '١٤٩ ألف'}, label: {en: 'transactions analyzed', ar: 'معاملة تم تحليلها'}},
      {value: {en: '3', ar: '٣'}, label: {en: 'store locations compared', ar: 'فروع تمت مقارنتها'}},
      {value: {en: '$4.81', ar: '٤٫٨١$'}, label: {en: 'highest ticket: Lower Manhattan', ar: 'أعلى فاتورة: لوير مانهاتن'}},
    ],
    title: {en: 'Coffee Shop Sales Analysis', ar: 'تحليل مبيعات مقهى'},
    tagline: {
      en: 'Python for the digging, Power BI for the telling.',
      ar: 'Python للتنقيب، وPower BI للسرد.',
    },
    tools: ['Python', 'Pandas', 'Power BI'],
    fact: {en: '149K transactions · 3 stores', ar: '١٤٩ ألف معاملة · ٣ فروع'},
    context: {
      en: 'Transaction-level coffee shop data across locations, with no clear picture of when or where revenue peaks.',
      ar: 'بيانات معاملات تفصيلية لمقهى عبر فروع متعددة، دون صورة واضحة عن موعد أو مكان ذروة الإيرادات.',
    },
    approach: [
      {en: 'Analyzed sales data in Python (Pandas) to identify revenue trends and customer behavior patterns.', ar: 'حللت بيانات المبيعات في Python (Pandas) لتحديد اتجاهات الإيرادات وأنماط سلوك العملاء.'},
      {en: 'Built an interactive Power BI dashboard to track KPIs and sales performance.', ar: 'بنيت لوحة Power BI تفاعلية لتتبع مؤشرات الأداء وأداء المبيعات.'},
    ],
    outcome: [
      {en: 'Hell\'s Kitchen leads on revenue ($236.5K), Astoria second ($232.2K) and Lower Manhattan third ($230.1K) - all within one percentage point, so the useful finding is the shape of the day, not the ranking.', ar: 'هيلز كيتشن في المقدمة إيرادًا (٢٣٦٫٥ ألف دولار)، ثم أستوريا (٢٣٢٫٢ ألف) ثم لوير مانهاتن (٢٣٠٫١ ألف) - الفارق أقل من نقطة مئوية واحدة، لذا الفائدة الحقيقية في شكل اليوم لا في الترتيب.'},
      {en: 'Lower Manhattan has the highest average ticket ($4.81 per transaction) on the fewest transactions, and revenue doubles from January to June.', ar: 'لوير مانهاتن لديه أعلى متوسط فاتورة (٤٫٨١ دولار للمعاملة) على أقل عدد معاملات، والإيراد يتضاعف من يناير إلى يونيو.'},
    ],
    chart: 'kpi',
    chartData: [
      {label: "Hell's Kitchen", value: 33.8},
      {label: 'Astoria', value: 33.2},
      {label: 'Lower Manhattan', value: 32.9},
    ],
  },
  {
    slug: 'car-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/car-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/car-sales-dashboard',
    shots: ['/media/projects/car-sales-overview.jpg', '/media/projects/car-sales-details.jpg'],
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
    shots: ['/media/projects/pizza-sales-dashboard.jpg'],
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
];
