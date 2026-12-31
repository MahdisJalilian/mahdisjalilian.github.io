import { ProjectItem, RenderVariation } from '../types/studio';

const buildVariations = (baseImage: string): RenderVariation[] => [
  {
    id: 'var-a',
    code: 'A',
    label: 'رندر اصلی',
    labelEn: 'Primary Render',
    description: 'نورپردازی و متریال نهایی طراحی‌شده توسط استودیو مهدیس جلیلیان.',
    image: baseImage,
    lightingTemp: '3200K',
    dominantHex: ['#D2C8BA', '#8A6D53', '#543F2B'],
  },
];

export const PROJECTS: ProjectItem[] = [
  /* -------------------------------------------------------------
     01 — Warm Fluted Oak Kitchen (real-02)
  ------------------------------------------------------------- */
  {
    id: 'proj-real-02',
    slug: 'warm-fluted-oak-kitchen',
    title: 'آشپزخانه مدرن گرم با جزیره فلت‌چوب و طاق قوسی',
    subtitle: 'ترکیب چوب بلوط شیاردار، کابینت کرم مات و نور طبیعی رو به حیاط',
    isSample: false,
    featured: true,
    category: 'طراحی آشپزخانه',
    domain: 'مسکونی',
    style: 'مینیمال گرم',
    roomType: 'آشپزخانه و ناهارخوری',
    areaSqm: 'طراحی اختصاصی',
    year: 1405,
    durationWeeks: 'طراحی اختصاصی',
    shortDescription:
      'آشپزخانه‌ای پرنور با جزیره مرکزی فلت‌چوب بلوط، طاق قوسی کافی‌بار با نور مخفی گرم، صفحه کوارتز آبشاری و صندلی‌های بار برنزی بوکله.',
    concept:
      'کانسپت این پروژه بر پایه گشودگی به فضای سبز بیرونی و خلق یک آشپزخانه دنج و امروزی است. استفاده از ریتم عمودی چوب بلوط (Fluted Oak) روی جزیره و ستون تجهیزات، گرما و عمق لمسی به سطوح صاف و روشن کرم مات می‌بخشد.',
    spatialOrganization:
      'پلان Uشکل همراه با جزیره مرکزی کارآمد، مثلث کار ارگونومیک میان یخچال هوشمند، سینک رو به پنجره و اجاق گاز ایجاد می‌کند. طاق قوسی کافی‌بار میان دو پنجره قدی به‌عنوان نقطه کانونی تقارن عمل می‌کند.',
    materialSelection:
      'کابینت‌های MDF مات کرم عاجی بدون دستگیره، پنل‌های چوب بلوط طبیعی شیاردار، صفحه کوارتز سفید رگه‌دار آبشاری برای جزیره و پارکت بلوط روشن یکپارچه در کف.',
    lightingStrategy:
      'ترکیب حداکثری نور طبیعی از پنجره‌های بزرگ حیاط با لاین نوری مربعی توکار در سقف و نوار LED گرم درون طاق قوسی کافی‌بار برای خلق اتمسفر شامگاهی دلنشین.',
    furnitureSelection:
      'صندلی‌های بار با اسکلت برنزی/طلایی مات و روکش پارچه بوکله کرم‌طوسی که هماهنگی دقیق با بافت گرم چوب و سنگ روشن دارند.',
    colorPsychology:
      'پالت ماسه‌ای، عاجی و بلوط عسلی با آرامش طبیعی و گرمای خانگی، حس وسعت و روشنایی فضا را در تمام ساعات روز تقویت می‌کند.',
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['پلان و چیدمان ارگونومیک', 'مدلسازی جزئیات چوب شیاردار', 'نورپردازی روز و شب', 'رندر نهایی V-Ray'],
    coverImage: './my-projects/real-02/view-1.webp',
    cadImages: [],
    wireframeImage: './my-projects/real-02/view-1.webp',
    clayModelImage: './my-projects/real-02/view-1.webp',
    basicMaterialImage: './my-projects/real-02/view-2.webp',
    detailedModelImage: './my-projects/real-02/view-3.webp',
    renderImages: [
      { id: 'r2-1', title: 'نمای اصلی جزیره فلت‌چوب و پنجره‌های حیاط', kind: 'رندر روز', image: './my-projects/real-02/view-1.webp', camera: '32mm Architectural' },
      { id: 'r2-2', title: 'زاویه سه‌رخ کافی‌بار قوسی و کابینت‌های شیاردار', kind: 'زاویه دوم', image: './my-projects/real-02/view-2.webp', camera: '35mm Interior' },
      { id: 'r2-3', title: 'دیوار تجهیزات، فر توکار و یخچال هوشمند', kind: 'جزئیات متریال', image: './my-projects/real-02/view-3.webp', camera: '40mm Detail' },
    ],
    renderVariations: buildVariations('./my-projects/real-02/view-1.webp'),
    palette: [
      { name: 'کرم عاجی مات', role: 'کابینت‌های اصلی', hex: '#EBE6DE' },
      { name: 'کوارتز سفید گرم', role: 'صفحه جزیره آبشاری', hex: '#D4C9BC' },
      { name: 'بلوط عسلی شیاردار', role: 'جزیره و قاب‌های چوبی', hex: '#99856E' },
      { name: 'پارکت بلوط روشن', role: 'پوشش کف', hex: '#C2B2A3' },
      { name: 'برنز گرم', role: 'فریم صندلی بار و جزئیات', hex: '#715338' },
      { name: 'قهوه‌ای تیره سایه', role: 'عمق طاق کافی‌بار', hex: '#60452B' },
    ],
    materialBoard: [
      { name: 'رنگ پولیشی کرم مات', category: 'کابینت و چوب', finish: 'فلت مات بدون دستگیره', hex: '#EBE6DE', note: 'بدنه اصلی کابینت‌های زمینی و هوایی' },
      { name: 'روکش بلوط شیاردار عمودی', category: 'کابینت و چوب', finish: 'چوب طبیعی مات', hex: '#99856E', note: 'بدنه جزیره، دیوار قدی و کابینت هوایی' },
      { name: 'کوارتز سفید رگه‌دار', category: 'سنگ', finish: 'مات / ساتن', hex: '#D4C9BC', note: 'صفحه آبشاری جزیره مرکزی' },
      { name: 'پارکت لمینت بلوط روشن', category: 'کف', finish: 'بافت چوب طبیعی', hex: '#C2B2A3', note: 'هماهنگی کامل با کابینت‌ها' },
      { name: 'فلز برنجی مات + پارچه بوکله', category: 'پارچه و مبلمان', finish: 'الکتروپلیت مات', hex: '#715338', note: 'صندلی‌های بار جزیره' },
    ],
  },

  /* -------------------------------------------------------------
     02 — Rooftop Industrial Specialty Cafe (real-05-cafe)
  ------------------------------------------------------------- */
  {
    id: 'proj-real-05-cafe',
    slug: 'rooftop-industrial-specialty-cafe',
    title: 'کافه روف‌گاردن و فضای باز مدرن صنعتی',
    subtitle: 'هم‌نشینی میکروسمنت دودی، چوب عمودی گرم و تراس شبانه شهری',
    isSample: false,
    featured: true,
    category: 'طراحی رستوران و کافه',
    domain: 'تجاری',
    style: 'صنعتی مدرن',
    roomType: 'رستوران و کافه',
    areaSqm: 'طراحی اختصاصی',
    year: 1404,
    durationWeeks: 'طراحی اختصاصی',
    shortDescription:
      'طراحی یکپارچه بار قهوه داخلی، آشپزخانه آماده‌سازی با پنجره سرو به تراس و محوطه روف‌گاردن مجهز به چترهای سایه‌بان و نورپردازی شبانه.',
    concept:
      'این پروژه هویت بصری یک کافه تخصصی در مجاورت استودیو ورزشی را با کنتراست هوشمندانه بتن دودی و گرمای چوب شکل می‌دهد. شفافیت شیشه‌ای میان فضای داخل و تراس، جریان پیوسته مهمانان را در روز و شب تقویت می‌کند.',
    spatialOrganization:
      'تفکیک شفاف به سه زون: کانتر اسپرسو و نشستن سریع بار با تابلوی برندینگ داخلی، آشپزخانه خطی خاکستری با پنجره کشویی سرو به تراس، و محوطه روف‌گاردن چهارفصل.',
    materialSelection:
      'میکروسمنت خاکستری و ذغالی در دیوار و کف، لمبه‌چوب طبیعی عمودی در نما و کانتر بار، سنگ تراورتن کرم برای میز بار کناری، کابینت فلت طوسی دودی با صفحه چوب بلوط و شیشه با قاب فلزی مشکی.',
    lightingStrategy:
      'لاین‌های نوری سفید خنثی روی سقف ذغالی، آویزهای مخروطی مشکی بالای دستگاه اسپرسو، نوارهای LED گرم زیر لبه سقف تراس و چراغ‌های رومیزی شارژی روی میزهای روف‌گاردن.',
    furnitureSelection:
      'چهارپایه‌های بار با فریم چوبی و نشیمن خاکستری در داخل، همراه با ست میز و صندلی فضای باز فلز مشکی و چوب ترمو زیر چترهای بژ گرم.',
    colorPsychology:
      'تضاد ذغالی مات و آبی عمیق آسمان شب با نورهای کهربایی و بافت گرم چوب، فضایی صمیمی، شهری و فراموش‌نشدنی برای مهمانان می‌سازد.',
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['زون‌بندی فضای سرو و آشپزخانه', 'طراحی نما و تراس روف‌گاردن', 'نورپردازی روز و شب', 'رندر نهایی V-Ray'],
    coverImage: './my-projects/real-05-cafe/view-6.webp',
    cadImages: [],
    wireframeImage: './my-projects/real-05-cafe/view-1.webp',
    clayModelImage: './my-projects/real-05-cafe/view-2.webp',
    basicMaterialImage: './my-projects/real-05-cafe/view-3.webp',
    detailedModelImage: './my-projects/real-05-cafe/view-5.webp',
    renderImages: [
      { id: 'r5-1', title: 'تراس روف‌گاردن کافه در نورپردازی غروب و شب', kind: 'رندر شب', image: './my-projects/real-05-cafe/view-6.webp', camera: '28mm Twilight' },
      { id: 'r5-2', title: 'کانتر اصلی اسپرسو، دیوار چوبی و میز بار سنگی', kind: 'رندر روز', image: './my-projects/real-05-cafe/view-1.webp', camera: '28mm Front Elevation' },
      { id: 'r5-3', title: 'محوطه بیرونی و چترهای سایه‌بان در روز', kind: 'زاویه دوم', image: './my-projects/real-05-cafe/view-5.webp', camera: '28mm Daylight' },
      { id: 'r5-4', title: 'آشپزخانه آماده‌سازی با پنجره سرو رو به تراس', kind: 'جزئیات متریال', image: './my-projects/real-05-cafe/view-3.webp', camera: '28mm Interior' },
      { id: 'r5-5', title: 'خط کابینت‌های خاکستری مات و لاین نوری مشکی', kind: 'جزئیات نورپردازی', image: './my-projects/real-05-cafe/view-2.webp', camera: '30mm Detail' },
      { id: 'r5-6', title: 'ارتباط شیشه‌ای ایستگاه بار با استودیو ورزشی', kind: 'زاویه دوم', image: './my-projects/real-05-cafe/view-4.webp', camera: '28mm Wide' },
    ],
    renderVariations: buildVariations('./my-projects/real-05-cafe/view-6.webp'),
    palette: [
      { name: 'ذغالی مات سقف و سازه', role: 'بدنه اصلی و نما', hex: '#1E1D1C' },
      { name: 'چوب ترمو طبیعی', role: 'کانتر، نرده و مبلمان', hex: '#8D7D6C' },
      { name: 'میکروسمنت طوسی گرم', role: 'کف و دیوارهای داخلی', hex: '#A6A29B' },
      { name: 'خاکستری دودی مات', role: 'کابینت‌های آماده‌سازی', hex: '#59534E' },
      { name: 'تراورتن کرم', role: 'میز بار کناری و کف تراس', hex: '#C1BDB6' },
      { name: 'سرمه‌ای غروب', role: 'تضاد نوری شبانه تراس', hex: '#243A5B' },
    ],
    materialBoard: [
      { name: 'میکروسمنت طوسی و ذغالی', category: 'دیوار', finish: 'بافت‌دار مات صنعتی', hex: '#A6A29B', note: 'پوشش یکپارچه دیوار و کف داخلی' },
      { name: 'چوب لمبه عمودی (ترموود)', category: 'کابینت و چوب', finish: 'روکش محافظ فضای باز', hex: '#8D7D6C', note: 'نمای تراس و بدنه کانتر اصلی' },
      { name: 'کابینت فلت دودی مات', category: 'کابینت و چوب', finish: 'ضدخش صنعتی', hex: '#59534E', note: 'تجهیزات و ذخیره‌سازی بار و آشپزخانه' },
      { name: 'سنگ تراورتن / پرسلان بتنی', category: 'سنگ', finish: 'هوند / مات', hex: '#C1BDB6', note: 'میز بار کناری و کفپوش تراس' },
      { name: 'فولاد مشکی مات', category: 'نورپردازی و فلز', finish: 'رنگ کوره‌ای مشکی', hex: '#1E1D1C', note: 'پروفیل پنجره، آویزها و پایه مبلمان' },
    ],
  },

  /* -------------------------------------------------------------
     03 — Classic Ivory & Oak Kitchen (real-06-classic)
  ------------------------------------------------------------- */
  {
    id: 'proj-real-06-classic',
    slug: 'classic-ivory-oak-kitchen',
    title: 'آشپزخانه نئوکلاسیک و کلاسیک عاجی با کافی‌بار بلوط',
    subtitle: 'ظرافت منبت‌های کلاسیک، تاج دندانی و تضاد گرم کافی‌بار چوبی',
    isSample: false,
    featured: true,
    category: 'طراحی آشپزخانه',
    domain: 'مسکونی',
    style: 'نئوکلاسیک',
    roomType: 'آشپزخانه و ناهارخوری',
    areaSqm: 'طراحی اختصاصی',
    year: 1403,
    durationWeeks: 'طراحی اختصاصی',
    shortDescription:
      'آشپزخانه‌ای باشکوه با کابینت‌های بافت‌دار عاجی، هود کارشده متقارن، دریچه حصیری، صفحه ماربل طلایی و کنج کافی‌بار بلوط شیاردار با نور مخفی.',
    concept:
      'این طراحی اصالت معماری کلاسیک اروپایی را با حس گرم و زنده چوب طبیعی بلوط پیوند می‌زند. کنج کافی‌بار چوبی میان کمدهای قدی سفید، نقطه‌ای امروزی و کاربردی در دل یک آشپزخانه کلاسیک خلق کرده است.',
    spatialOrganization:
      'ترکیب متقارن دیوار اجاق گاز به‌عنوان نقطه کانونی اصلی، زون یخچال و فر دوقلو کلاسیک در جناح چپ، سینک و شستشو زیر کابینت‌های حصیری، و دیوار مستقل کافی‌بار با ۶ کشو عمیق.',
    materialSelection:
      'چوب رنگ‌شده سفید عاجی با پتینه ظریف بافت چوب، منبت‌ها و سرستون‌های کلاسیک، کابینت مشبک حصیری (Rattan/Cane)، سنگ پرسلان کلکته با رگه‌های طلایی، پارکت بلوط طبیعی و دستگیره‌های برنزی آنتیک.',
    lightingStrategy:
      'نورپردازی مخفی گرم دور گچ‌بری سقف، نور خطی زیر کابینت‌ها روی سنگ کلکته، هالوژن داخلی شلف‌های تزئینی و نوار LED گرم درون طبقات کافی‌بار چوبی.',
    furnitureSelection:
      'ستونک‌های خراطی‌شده زیر پیشانی گاز و فرهای توکار کلاسیک با دکمه‌های برنزی هماهنگ با دستگیره‌ها.',
    colorPsychology:
      'رنگ عاجی گرم و سفید استخوانی در کنار رگه‌های طلایی سنگ و بلوط عسلی، حس اصالت، تمیزی و صمیمیت خانوادگی را القا می‌کند.',
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['طراحی تقارن و جزئیات منبت', 'انتخاب سنگ و دستگیره آنتیک', 'طراحی کافی‌بار بلوط', 'رندر نهایی V-Ray'],
    coverImage: './my-projects/real-06-classic/view-1.webp',
    cadImages: [],
    wireframeImage: './my-projects/real-06-classic/view-1.webp',
    clayModelImage: './my-projects/real-06-classic/view-2.webp',
    basicMaterialImage: './my-projects/real-06-classic/view-3.webp',
    detailedModelImage: './my-projects/real-06-classic/view-4.webp',
    renderImages: [
      { id: 'r6-1', title: 'نمای متقارن هود کلاسیک، منبت‌ها و کف چوبی', kind: 'رندر روز', image: './my-projects/real-06-classic/view-1.webp', camera: '30mm Symmetry' },
      { id: 'r6-2', title: 'زون سینک، سرستون دکوری و کابینت مشبک حصیری', kind: 'زاویه دوم', image: './my-projects/real-06-classic/view-2.webp', camera: '32mm Interior' },
      { id: 'r6-3', title: 'کافی‌بار مستقل با چوب بلوط شیاردار و نور مخفی', kind: 'جزئیات نورپردازی', image: './my-projects/real-06-classic/view-3.webp', camera: '35mm Warm Light' },
      { id: 'r6-4', title: 'ستون فرهای کلاسیک، یخچال و تقارن سرستون‌ها', kind: 'جزئیات متریال', image: './my-projects/real-06-classic/view-4.webp', camera: '32mm Detail' },
    ],
    renderVariations: buildVariations('./my-projects/real-06-classic/view-1.webp'),
    palette: [
      { name: 'سفید عاجی پتینه', role: 'کابینت‌های کلاسیک', hex: '#E7E3DB' },
      { name: 'بژ سنگی گرم', role: 'بین‌کابینتی کلکته', hex: '#CFC6BA' },
      { name: 'کرم خاکستری سایه', role: 'قاب‌ها و گچ‌بری سقف', hex: '#AFA191' },
      { name: 'بلوط گرم کافی‌بار', role: 'نیش چوبی و پارکت', hex: '#8A6D53' },
      { name: 'برنز آنتیک', role: 'دستگیره‌ها و شیرآلات فر', hex: '#765A42' },
    ],
    materialBoard: [
      { name: 'رنگ پلی‌اورتان عاجی بافت‌دار', category: 'کابینت و چوب', finish: 'مات با پتینه چوب', hex: '#E7E3DB', note: 'درب‌های قاب‌دار و منبت‌کاری‌شده' },
      { name: 'اسلب کلکته طلایی', category: 'سنگ', finish: 'پولیش لطیف', hex: '#CFC6BA', note: 'بین‌کابینتی و صفحه کانتر' },
      { name: 'چوب بلوط شیاردار کافی‌بار', category: 'کابینت و چوب', finish: 'روکش طبیعی مات', hex: '#8A6D53', note: 'پس‌زمینه و شلف‌های کافی‌بار' },
      { name: 'پارکت چوب طبیعی بلوط', category: 'کف', finish: 'بافت‌دار گرم', hex: '#978571', note: 'پوشش یکدست کف آشپزخانه' },
      { name: 'یراق برنزی آنتیک', category: 'نورپردازی و فلز', finish: 'کهنه‌کاری مات', hex: '#765A42', note: 'دستگیره‌های خطی و اکسسوری‌ها' },
    ],
  },

  /* -------------------------------------------------------------
     04 — Minimalist Spa & Massage Suite (real-04-spa)
  ------------------------------------------------------------- */
  {
    id: 'proj-real-04-spa',
    slug: 'minimalist-spa-massage-suite',
    title: 'اتاق ماساژ و اسپا با میکروسمنت و چوب بلوط جناغی',
    subtitle: 'خلق آرامش حسی با آینه‌های تمام‌قد، نور خطی نرم و بافت‌های طبیعی',
    isSample: false,
    featured: true,
    category: 'طراحی فضاهای تجاری',
    domain: 'تجاری',
    style: 'مینیمال گرم',
    roomType: 'کل فضای داخلی',
    areaSqm: 'طراحی اختصاصی',
    year: 1404,
    durationWeeks: 'طراحی اختصاصی',
    shortDescription:
      'سوئیت اسپا و ماساژ با دیوارهای میکروسمنت طوسی، پارکت بلوط جناغی، کنسول و کمد دیواری تمام‌چوب، آینه قدی برنزی و دیوارکوب‌های استوانه‌ای برنجی.',
    concept:
      'در طراحی یک فضای درمانی با عرض محدود، هدف اصلی ایجاد عمق بصری، سکوت ذهنی و حس لوکس اسپا بوده است. آینه سراسری تمام‌قد در دیوار روبه‌رو، عرض و نور فضا را دو برابر نشان می‌دهد.',
    spatialOrganization:
      'استقرار تخت ماساژ روی محور مرکزی فضا، کمدهای تمام‌قد چوبی در انتها برای ذخیره‌سازی حوله و لوازم، و کنسول روشویی شناور همراه با قفسه‌های نمایش محصولات در جبهه راست.',
    materialSelection:
      'دیوارهای میکروسمنت / لایم‌واش خاکستری بافت‌دار، پارکت بلوط چیدمان جناغی (Herringbone)، چوب بلوط گرم برای کنسول و کمد دیواری، آینه دودی/برنزی بدون قاب، سنگ روشویی کاسه‌ای سفید و شیرآلات مشکی مات.',
    lightingStrategy:
      'نور خطی توکار ممتد در سقف که در آینه قدی تکثیر می‌شود، جفت اسپات‌های سقفی دقیق و دیوارکوب‌های عمودی شیشه مات با پایه برنجی در دو طرف آینه روشویی.',
    furnitureSelection:
      'تخت ماساژ با ملحفه لحافی شیری گرم، کنسول چوبی سفارشی با جایگاه باز حوله رول‌شده و شلف‌های شناور نمایش رایحه‌ها و روغن‌های اسپا.',
    colorPsychology:
      'ترکیب خنثی طوسی بتنی و گرمای عسلی چوب بلوط ضربان بصری فضا را پایین می‌آورد و احساس پاکیزگی، آرامش و اعتماد به مشتری می‌دهد.',
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['بهینه‌سازی فضای باریک با آینه', 'طراحی کنسول روشویی سفارشی', 'لایه‌بندی نور آرامش‌بخش', 'رندر نهایی V-Ray'],
    coverImage: './my-projects/real-04-spa/view-1.webp',
    cadImages: [],
    wireframeImage: './my-projects/real-04-spa/view-1.webp',
    clayModelImage: './my-projects/real-04-spa/view-2.webp',
    basicMaterialImage: './my-projects/real-04-spa/view-3.webp',
    detailedModelImage: './my-projects/real-04-spa/view-1.webp',
    renderImages: [
      { id: 'r4-1', title: 'نمای اصلی اتاق ماساژ با آینه سراسری تمام‌قد', kind: 'رندر روز', image: './my-projects/real-04-spa/view-1.webp', camera: '26mm Symmetry' },
      { id: 'r4-2', title: 'نمای کنسول روشویی، کمد دیواری چوبی و تخت درمان', kind: 'زاویه دوم', image: './my-projects/real-04-spa/view-2.webp', camera: '28mm Interior' },
      { id: 'r4-3', title: 'نمای متقارن میز روشویی، شلف محصولات و دیوارکوب‌ها', kind: 'جزئیات نورپردازی', image: './my-projects/real-04-spa/view-3.webp', camera: '32mm Elevation' },
    ],
    renderVariations: buildVariations('./my-projects/real-04-spa/view-1.webp'),
    palette: [
      { name: 'میکروسمنت طوسی گرم', role: 'پوشش دیوارها', hex: '#B6ABA1' },
      { name: 'بتن دودی ملایم', role: 'بافت سایه دیوار', hex: '#998F86' },
      { name: 'بلوط جناغی عسلی', role: 'پارکت کف', hex: '#A58667' },
      { name: 'چوب بلوط طبیعی', role: 'کنسول و کمد دیواری', hex: '#89745F' },
      { name: 'گردویی تیره سایه', role: 'تاکید در و جزئیات', hex: '#4F3B2B' },
      { name: 'سفید سرامیکی', role: 'کاسه روشویی و منسوجات', hex: '#D1CBC4' },
    ],
    materialBoard: [
      { name: 'میکروسمنت ضد رطوبت', category: 'دیوار', finish: 'ابریشمی بافت‌دار', hex: '#B6ABA1', note: 'دیوارهای پیرامونی اتاق اسپا' },
      { name: 'پارکت بلوط هرینگ‌بون', category: 'کف', finish: 'مات طبیعی', hex: '#A58667', note: 'ایجاد ریتم و گرمای بصری در کف' },
      { name: 'چوب بلوط سفارشی', category: 'کابینت و چوب', finish: 'مقاوم در برابر رطوبت', hex: '#89745F', note: 'کنسول، قفسه‌ها و کمد قدی' },
      { name: 'آینه قدی برنزی فریم‌لس', category: 'سنگ', finish: 'تراش دقیق بدون قاب', hex: '#998F86', note: 'دو برابر کردن عمق فضا' },
      { name: 'برنج مات + شیشه اوپال', category: 'نورپردازی و فلز', finish: 'نور 3000K ملایم', hex: '#8E6A4B', note: 'دیوارکوب‌های استوانه‌ای کنار آینه' },
    ],
  },

  /* -------------------------------------------------------------
     05 — Walnut Arched Neoclassic Kitchen (real-01)
  ------------------------------------------------------------- */
  {
    id: 'proj-real-01',
    slug: 'walnut-arched-neoclassic-kitchen',
    title: 'آشپزخانه نئوکلاسیک گردویی با کافی‌بار قوسی و هود شیاردار',
    subtitle: 'تقارن مجسمه‌گونه هود قوسی در قاب سفید عاجی و چوب گردوی تیره',
    isSample: false,
    featured: true,
    category: 'طراحی آشپزخانه',
    domain: 'مسکونی',
    style: 'نئوکلاسیک',
    roomType: 'آشپزخانه و ناهارخوری',
    areaSqm: 'طراحی اختصاصی',
    year: 1403,
    durationWeeks: 'طراحی اختصاصی',
    shortDescription:
      'ترکیب چشم‌نواز چوب گردوی تیره در قاب یخچال و کافی‌بار قوسی، کابینت‌های عاجی شیکر با دستگیره برنجی کشیده و هود قوسی شیاردار.',
    concept:
      'این پروژه با الهام از تقارن نئوکلاسیک و فرم‌های قوسی معاصر، بخش پخت‌وپز را درون یک طاق سفید شاخص قاب می‌گیرد و در کنار آن کافی‌بار مستقل قوسی با پوشش چوب گردو و نور مخفی را به‌عنوان نقطه دعوت‌کننده خانه معرفی می‌کند.',
    spatialOrganization:
      'زون مرکزی پخت با هود شیاردار منحنی، کمدهای بلند عاجی در دو طرف، ایستگاه یخچال چهاردر با قاب گردویی و فر توکار در چپ، سینک و ظرفشویی در ضلع راست و کافی‌بار قوسی رو به پذیرایی.',
    materialSelection:
      'کابینت‌های شیکر رنگ‌شده عاجی گرم، روکش چوب گردوی تیره آمریکایی، دستگیره‌های بلند برنجی طلایی مات، سنگ ماربل/پرسلان کرم طلایی رگه‌دار در کف و بین‌کابینتی.',
    lightingStrategy:
      'لاین نوری مربعی توکار در سقف سفید، هالوژن‌های جفتی روی محدوده پخت و نوار LED گرم درون قوس کافی‌بار که انعکاس دلنشینی روی گیلاس‌ها ایجاد می‌کند.',
    furnitureSelection:
      'جزئیات نجاری اختصاصی قفسه گیلاس‌ها و دستگاه اسپرسو در کافی‌بار، همراه با هود منحنی فلت‌شیاردار.',
    colorPsychology:
      'تضاد باوقار گردوی تیره و عاجی روشن، درخشش برنجی را برجسته می‌کند و فضایی لوکس، تمیز و همیشه مد روز می‌آفریند.',
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['طراحی قوس کافی‌بار و هود', 'انتخاب روکش گردوی تیره', 'جزئیات دستگیره برنجی', 'رندر نهایی V-Ray'],
    coverImage: './my-projects/real-01/view-1.webp',
    cadImages: [],
    wireframeImage: './my-projects/real-01/view-1.webp',
    clayModelImage: './my-projects/real-01/view-2.webp',
    basicMaterialImage: './my-projects/real-01/view-3.webp',
    detailedModelImage: './my-projects/real-01/view-1.webp',
    renderImages: [
      { id: 'r1-1', title: 'نمای روبه‌رو هود شیاردار قوسی و کافی‌بار گردویی', kind: 'رندر روز', image: './my-projects/real-01/view-1.webp', camera: '32mm Symmetry' },
      { id: 'r1-2', title: 'زاویه ضلع سینک و کمدهای قدی با دستگیره برنجی', kind: 'زاویه دوم', image: './my-projects/real-01/view-2.webp', camera: '35mm Interior' },
      { id: 'r1-3', title: 'قاب چوب گردو برای یخچال و ستون فر توکار', kind: 'جزئیات متریال', image: './my-projects/real-01/view-3.webp', camera: '35mm Detail' },
    ],
    renderVariations: buildVariations('./my-projects/real-01/view-1.webp'),
    palette: [
      { name: 'عاجی گرم', role: 'کابینت‌های شیکر و هود', hex: '#E5E3E0' },
      { name: 'کرم سنگی رگه‌دار', role: 'کف و بین‌کابینتی', hex: '#D3C9C0' },
      { name: 'بژ طلایی ملایم', role: 'رگه‌های ماربل', hex: '#CCBDAC' },
      { name: 'گردوی تیره آمریکایی', role: 'قاب کافی‌بار و یخچال', hex: '#6C4E3B' },
      { name: 'گردویی عمیق', role: 'تاکید سایه‌ها', hex: '#514238' },
    ],
    materialBoard: [
      { name: 'روکش چوب گردوی تیره', category: 'کابینت و چوب', finish: 'رگه‌باز طبیعی', hex: '#6C4E3B', note: 'قاب کافی‌بار، پیشانی بالا و دور یخچال' },
      { name: 'رنگ پلی‌اورتان عاجی', category: 'کابینت و چوب', finish: 'ساتن مات', hex: '#E5E3E0', note: 'کابینت‌های شیکر و هود منحنی شیاردار' },
      { name: 'پرسلان ماربل کرم‌طلایی', category: 'سنگ', finish: 'پولیش لطیف', hex: '#D3C9C0', note: 'بین‌کابینتی و کفپوش' },
      { name: 'برنج طلایی مات', category: 'نورپردازی و فلز', finish: 'برس‌خورده', hex: '#C0AE9A', note: 'دستگیره‌های کشیده کلاسیک' },
    ],
  },

  /* -------------------------------------------------------------
     06 — Modern Oak & Artisan Tile Kitchen (real-03)
  ------------------------------------------------------------- */
  {
    id: 'proj-real-03',
    slug: 'modern-oak-artisan-tile-kitchen',
    title: 'آشپزخانه مدرن ترکیبی با کاشی سنتی و طاق قوسی چوبی',
    subtitle: 'پیوند مدرنیته خالص سفید و چوب بلوط با کاشی‌های دست‌ساز ایرانی',
    isSample: false,
    featured: true,
    category: 'طراحی آشپزخانه',
    domain: 'مسکونی',
    style: 'مدرن گرم',
    roomType: 'آشپزخانه و ناهارخوری',
    areaSqm: 'طراحی اختصاصی',
    year: 1402,
    durationWeeks: 'طراحی اختصاصی',
    shortDescription:
      'آشپزخانه بدون دستگیره سفید با پاخور و مغزی بلوط، طاق قوسی نورپردازی‌شده بالای سینک مشکی و ترکیب خلاقانه کاشی مترو سفید با کاشی‌های طرح سنتی.',
    concept:
      'این طراحی در پاسخ به علاقه کارفرما به فضاهای روشن و درعین‌حال هویت‌دار شکل گرفته است؛ یک باند عمودی از کاشی‌های طرح سنتی میان کاشی‌های مترو سفید، گرما و شخصیت هنری منحصربه‌فردی به دیوار سینک می‌بخشد.',
    spatialOrganization:
      'چیدمان Lشکل کارآمد شامل دیوار اجاق و شلف‌های دیواری باز روی براکت مشکی در ضلع چپ، سینک مشکی مرکزی زیر طاق قوسی نورانی و قاب بلوط مستقل برای یخچال سایدبای‌ساید.',
    materialSelection:
      'کابینت‌های فلت سفید مات با پروفیل دستگیره مخفی چوبی و پاخور بلوط، کاشی مترو سفید براق، کاشی‌های موزائیکی طرح سنتی، سینک گرانیتی و شیرآلات مشکی مات، شلف چوب بلوط و سنگ کف مرمر سفید رگه‌دار.',
    lightingStrategy:
      'هالوژن‌های دوتایی توکار در سقف برای روشنایی عمومی و نوار LED گرم ممتد پیرامون قوس چوبی برای برجسته‌سازی ظروف سرامیکی و کاشی‌های طرح‌دار.',
    furnitureSelection:
      'شلف‌های دیواری باز با پایه فلزی مشکی مات و باکس چوبی مرکزی درون قوس بالای سینک برای دسترسی سریع و نمایش گیاهان آپارتمانی.',
    colorPsychology:
      'سفید روشن حس نظم و پاکی را تقویت می‌کند، در حالی که بلوط عسلی و نقش‌های خاکی کاشی سنتی به فضا روح هنری و صمیمی می‌بخشند.',
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['ترکیب‌بندی کاشی سنتی و مترو', 'طراحی قوس چوبی و نور مخفی', 'جزئیات دستگیره مخفی بلوط', 'رندر نهایی V-Ray'],
    coverImage: './my-projects/real-03/view-1.webp',
    cadImages: [],
    wireframeImage: './my-projects/real-03/view-1.webp',
    clayModelImage: './my-projects/real-03/view-2.webp',
    basicMaterialImage: './my-projects/real-03/view-1.webp',
    detailedModelImage: './my-projects/real-03/view-2.webp',
    renderImages: [
      { id: 'r3-1', title: 'دیوار شاخص سینک با طاق قوسی چوبی و کاشی طرح سنتی', kind: 'رندر روز', image: './my-projects/real-03/view-1.webp', camera: '30mm Front Elevation' },
      { id: 'r3-2', title: 'زاویه شلف‌های دیواری باز و قاب چوبی یخچال', kind: 'زاویه دوم', image: './my-projects/real-03/view-2.webp', camera: '32mm Interior' },
    ],
    renderVariations: buildVariations('./my-projects/real-03/view-1.webp'),
    palette: [
      { name: 'سفید مات گرم', role: 'کابینت‌ها و کاشی مترو', hex: '#D8D5D0' },
      { name: 'مرمر روشن', role: 'سنگ کف', hex: '#CBC3B9' },
      { name: 'بلوط گرم', role: 'قوس، پاخور و شلف‌ها', hex: '#A69481' },
      { name: 'قهوه‌ای کاشی سنتی', role: 'اکسنت هنری دیوار', hex: '#8A7158' },
      { name: 'دودی / مشکی مات', role: 'شیرآلات، سینک و براکت', hex: '#543F2B' },
    ],
    materialBoard: [
      {
        name: 'ام دی اف پاک چوب کد ۹۹۵۶',
        category: 'کابینت و چوب',
        materialType: 'ام دی اف طرح چوب بلوط · کد ۹۹۵۶',
        finish: 'مات رگه‌دار گرم',
        hex: '#BA864E',
        image: './my-projects/real-03/materials/mdf-pakchoob-9956.webp',
        note: 'طاق قوسی، شلف‌های باز، پاخور و قاب یخچال',
      },
      {
        name: 'ام دی اف سفید پاک چوب',
        category: 'کابینت و چوب',
        materialType: 'ام دی اف فلت سفید',
        finish: 'سفید مات بدون دستگیره',
        hex: '#F6F5F3',
        image: './my-projects/real-03/materials/mdf-white-pakchoob.webp',
        note: 'بدنه اصلی کابینت‌های زمینی و هوایی',
      },
      {
        name: 'کاشی طرحدار بین کابینت',
        category: 'دیوار',
        materialType: 'کاشی طرح سنتی / پچ‌ورک',
        finish: 'لعاب‌دار مات بافت‌دار',
        hex: '#94826A',
        image: './my-projects/real-03/materials/tile-patterned-backsplash.webp',
        note: 'باند عمودی شاخص روی دیوار سینک',
      },
      {
        name: 'کاشی طرح آجر',
        category: 'دیوار',
        materialType: 'کاشی مترو سفید',
        finish: 'براق لعاب‌دار',
        hex: '#DCD8D3',
        image: './my-projects/real-03/materials/tile-brick-pattern.webp',
        note: 'پوشش دیوارهای بین‌کابینتی پیرامون سینک و اجاق',
      },
      {
        name: 'صفحه کابینت سفید براق',
        category: 'سنگ',
        materialType: 'صفحه کابینت براق',
        finish: 'سفید براق ضد رطوبت',
        hex: '#F4F4F4',
        image: './my-projects/real-03/materials/countertop-white-gloss.webp',
        note: 'صفحه اصلی کانتر و دور سینک',
      },
      {
        name: 'سرامیک کف',
        category: 'کف',
        materialType: 'سرامیک طرح مرمر سفید',
        finish: 'براق با رگه‌های خاکستری',
        hex: '#E1DEDC',
        image: './my-projects/real-03/materials/floor-ceramic.webp',
        note: 'کفپوش یکپارچه فضای آشپزخانه',
      },
    ],
  },
];

export const ALL_CATEGORIES = [
  'همه',
  'طراحی آشپزخانه',
  'طراحی رستوران و کافه',
  'طراحی فضاهای تجاری',
  'طراحی داخلی مسکونی',
  'طراحی ویلای لوکس',
  'طراحی اداری',
];

export const ALL_STYLES = [
  'همه',
  'مینیمال گرم',
  'نئوکلاسیک',
  'مدرن گرم',
  'صنعتی مدرن',
];

export const ALL_ROOMS = [
  'همه',
  'آشپزخانه و ناهارخوری',
  'رستوران و کافه',
  'کل فضای داخلی',
];

export const ALL_DOMAINS = ['همه', 'مسکونی', 'تجاری'];

export const ALL_YEARS = ['همه', '1405', '1404', '1403', '1402', '1401', '1400'];
