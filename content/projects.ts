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
  repo: string;
  kaggle?: string;
  shots?: string[];
  chart: 'bars' | 'donut' | 'line' | 'kpi';
  chartData: {label: string; value: number}[];
};

export const projects: Project[] = [
  {
    slug: 'sales-analytics-dashboard',
    repo: 'https://github.com/AhmedMohamedIbrahim2/sales-analytics-dashboard',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/sales-dataset',
    shots: ['/media/projects/sales-1.png', '/media/projects/sales-2.png', '/media/projects/sales-3.png', '/media/projects/sales-4.png', '/media/projects/sales-5.png'],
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
      {en: 'Recommended pricing and marketing strategies targeted at the highest-value segments.', ar: 'قدّمت توصيات لاستراتيجيات تسعير وتسويق تستهدف الشرائح الأعلى قيمة.'},
    ],
    chart: 'line',
    chartData: [
      {label: 'Jan', value: 20},
      {label: 'Mar', value: 34},
      {label: 'May', value: 61},
      {label: 'Jul', value: 58},
      {label: 'Sep', value: 44},
      {label: 'Nov', value: 72},
    ],
  },
  {
    slug: 'coffee-shop-sales-analysis',
    repo: 'https://github.com/AhmedMohamedIbrahim2/coffee-shop-sales-analysis',
    kaggle: 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/coffee-shop-sales-dataset',
    index: '04',
    year: '2023',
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
      {en: 'Identified the top-performing location (Astoria) and peak sales periods (May-June), giving the team a concrete target for staffing and promos.', ar: 'حدّدت الفرع الأعلى أداءً (أستوريا) وفترات ذروة المبيعات (مايو-يونيو)، مما أعطى الفريق هدفًا واضحًا للتوظيف والعروض.'},
    ],
    chart: 'kpi',
    chartData: [
      {label: 'Astoria', value: 38},
      {label: "Hell's Kitchen", value: 33},
      {label: 'Lower Manhattan', value: 29},
    ],
  },
];
