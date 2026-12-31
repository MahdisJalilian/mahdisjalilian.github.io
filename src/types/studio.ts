export type ProjectDomain = 'مسکونی' | 'تجاری' | 'اداری' | 'ویلایی';

export type ProjectCategory =
  | 'طراحی داخلی مسکونی'
  | 'طراحی آپارتمان مدرن'
  | 'طراحی ویلای لوکس'
  | 'طراحی آشپزخانه'
  | 'طراحی اتاق خواب'
  | 'طراحی فضاهای تجاری'
  | 'طراحی رستوران و کافه'
  | 'طراحی اداری';

export type DesignStyle =
  | 'مدرن لوکس'
  | 'مینیمال گرم'
  | 'نئومدرن'
  | 'جاپاندی'
  | 'اسکاندیناوی'
  | 'دارک مدرن'
  | 'مدیترانه‌ای'
  | 'صنعتی مدرن';

export type RoomType =
  | 'نشیمن و پذیرایی'
  | 'آشپزخانه و ناهارخوری'
  | 'اتاق خواب مستر'
  | 'کل فضای داخلی'
  | 'فضای اداری و جلسه'
  | 'رستوران و کافه'
  | 'فروشگاه و گالری';

export interface ColorSwatch {
  name: string;
  role: string;
  hex: string;
}

export interface MaterialItem {
  name: string;
  category: 'کف' | 'دیوار' | 'کابینت و چوب' | 'سنگ' | 'پارچه و مبلمان' | 'نورپردازی و فلز' | (string & {});
  finish: string;
  hex?: string;
  /** Editable material type/code text displayed instead of HEX when provided */
  materialType?: string;
  /** Optional real texture swatch image URL (WebP) */
  image?: string;
  note: string;
}

export interface RenderVariation {
  id: string;
  code: 'A' | 'B' | 'C' | 'D' | 'E';
  label: string;
  labelEn: string;
  description: string;
  image: string;
  filterCss?: string;
  lightingTemp: string;
  dominantHex: string[];
}

export interface CadDrawing {
  id: string;
  title: string;
  type:
    | 'پلان وضع موجود'
    | 'پلان پیشنهادی'
    | 'چیدمان مبلمان'
    | 'پلان نورپردازی'
    | 'پلان سقف کاذب'
    | 'نقشه اندازه‌گذاری اجرایی'
    | 'مقطع و نما';
  scale: string;
  sheetCode: string;
  description: string;
  variant: 'existing' | 'proposed' | 'furniture' | 'lighting' | 'ceiling' | 'dimensioned' | 'elevation';
  image?: string;
}

export interface RenderGalleryItem {
  id: string;
  title: string;
  kind: 'رندر روز' | 'رندر شب' | 'زاویه دوم' | 'جزئیات متریال' | 'جزئیات مبلمان' | 'جزئیات نورپردازی';
  image: string;
  camera: string;
  filterCss?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  isSample: boolean;
  featured: boolean;
  category: ProjectCategory | (string & {});
  domain: ProjectDomain | (string & {});
  style: DesignStyle | (string & {});
  roomType: RoomType | (string & {});
  location?: string;
  areaSqm: number | string;
  year: number | string;
  durationWeeks: number | string;
  shortDescription: string;
  concept: string;
  spatialOrganization: string;
  materialSelection: string;
  lightingStrategy: string;
  furnitureSelection: string;
  colorPsychology: string;
  software: ('AutoCAD' | '3ds Max' | 'Revit' | 'V-Ray')[];
  stages: string[];
  coverImage: string;
  cadImages: CadDrawing[];
  wireframeImage: string;
  clayModelImage: string;
  basicMaterialImage: string;
  detailedModelImage: string;
  renderImages: RenderGalleryItem[];
  renderVariations: RenderVariation[];
  palette: ColorSwatch[];
  materialBoard: MaterialItem[];
}

export interface PalettePreset {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  mood: string;
  image: string;
  wallColor: ColorSwatch;
  floorMaterial: ColorSwatch & { materialName: string };
  furnitureColor: ColorSwatch;
  cabinetFinish: ColorSwatch & { finishName: string };
  woodTone: ColorSwatch;
  lightingMood: { label: string; kelvin: string; overlay: string; brightness: number };
  cssFilter: string;
  overlayTint: string;
  allSwatches: string[];
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  iconName: string;
  image: string;
  deliverables: string[];
  process: string[];
  duration: string;
  category: 'طراحی' | 'نقشه‌کشی' | 'سه‌بعدی' | 'مشاوره';
}
