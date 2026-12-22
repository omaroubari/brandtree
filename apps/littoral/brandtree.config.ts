import { defineConfig } from "brandtree";
import type { BrandtreeConfigInput } from "brandtree";

type Brand = BrandtreeConfigInput["brand"];
type Scheme = Brand["theme"]["light"];
type Style = Brand["typography"]["scale"][number];

const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
function family(id: string, name: string, hex: readonly string[]): Brand["colors"]["palette"][number] {
  return {
    id, name,
    shades: Object.fromEntries(stops.map((step, index) => [
      step, { space: "hex", value: hex[index]! },
    ])) as Brand["colors"]["palette"][number]["shades"],
  };
}

const deep = "deep-950";
const chalk = "chalk-100";
const signal = "signal-500";
const light: Scheme = {
  background: chalk, foreground: deep, card: "chalk-50", cardForeground: deep,
  popover: "chalk-50", popoverForeground: deep, primary: deep, primaryForeground: chalk,
  secondary: "chalk-200", secondaryForeground: deep, muted: "chalk-200", mutedForeground: "deep-700",
  accent: "deep-900", accentForeground: chalk, destructive: "signal-800", destructiveForeground: "white",
  border: "chalk-300", input: "chalk-300", ring: "signal-700",
  chart1: signal, chart2: "deep-700", chart3: "deep-500", chart4: "chalk-400", chart5: "chalk-700",
  sidebar: chalk, sidebarForeground: deep, sidebarPrimary: deep, sidebarPrimaryForeground: chalk,
  sidebarAccent: "chalk-200", sidebarAccentForeground: deep, sidebarBorder: "chalk-300", sidebarRing: "signal-700",
};
const dark: Scheme = {
  background: deep, foreground: chalk, card: "deep-900", cardForeground: chalk,
  popover: "deep-900", popoverForeground: chalk, primary: signal, primaryForeground: deep,
  secondary: "deep-800", secondaryForeground: chalk, muted: "deep-800", mutedForeground: "deep-200",
  accent: "deep-900", accentForeground: chalk, destructive: signal, destructiveForeground: deep,
  border: "deep-800", input: "deep-700", ring: signal,
  chart1: signal, chart2: "deep-200", chart3: "deep-500", chart4: "chalk-400", chart5: "chalk-200",
  sidebar: deep, sidebarForeground: chalk, sidebarPrimary: signal, sidebarPrimaryForeground: deep,
  sidebarAccent: "deep-800", sidebarAccentForeground: chalk, sidebarBorder: "deep-800", sidebarRing: signal,
};

const style = (id: string, name: string, font: "display"|"text", weight: number, size: string, lineHeight: string, tracking: string, sample: string, role: string): Style =>
  ({ id, name, font, weight, size, lineHeight, tracking, sample, role });

const scale = [
  style("display-plus", "Cover", "display", 760, "clamp(3rem, 9vw, 7.5rem)", ".91", "-.065em", "Study the edge.", "Covers, posters and deliberate opening moments."),
  style("display-1", "Headline", "display", 730, "clamp(2.25rem, 5vw, 4.2rem)", "1.02", "-.05em", "The coast is not a line.", "Page openings and exhibition headlines."),
  style("display-2", "Statement", "display", 680, "clamp(1.75rem, 3vw, 2.5rem)", "1.13", "-.035em", "The shape of change.", "Short headlines for chapter openings."),
  style("title-1", "Section", "display", 700, "1.5rem", "1.25", "-.02em", "Reading the shore", "Section and figure headings."),
  style("title-2", "Subsection", "display", 700, "1.25rem", "1.3", "-.01em", "Sample handling", "Labels that group a set of actions."),
  style("body", "Reading", "text", 430, "1rem", "1.6", "0", "Observe twice. Record once.", "Guides, field notes and long-form reading."),
  style("caption", "Caption", "text", 500, ".8rem", "1.4", "0", "Station 04 · Low water", "Credits, dimensions, and figure notes."),
  style("signal-1", "Signal", "text", 700, ".75rem", "1.35", ".1em", "FIELD RECORD 001", "Short Latin identification labels."),
];

export default defineConfig({
  fonts: [
    { name: "Manrope", cssVariable: "--font-littoral", provider: "local", fallbacks: ["system-ui", "sans-serif"],
      options: { variants: [{ src: ["./assets/fonts/manrope-latin.woff2"], weight: "200 800", style: "normal" }] } },
    { name: "Noto Sans Arabic", cssVariable: "--font-littoral-ar", provider: "local", fallbacks: ["system-ui", "sans-serif"],
      options: { variants: [
        { src: ["./assets/fonts/noto-sans-arabic-arabic.woff2"], weight: "100 900", style: "normal" },
      ] } },
  ],
  brand: {
    meta: { name: "Littoral", tagline: "Coastal field station", documentTitle: "Study the edge.", version: "1.0", year: 2026,
      url: "https://littoral.example", description: "Field manual for Littoral, a fictional coastal observation station. Brand identity, applications and production assets." },
    colors: {
      palette: [
        family("deep", "Deep water", ["#E7EEF0","#D1E0E4","#AEC4CD","#86A5B1","#678995","#4C6C79","#3B5763","#2D4753","#203640","#172A34","#101E27"]),
        family("chalk", "Shell", ["#FAF8F0","#F2ECDD","#E9E1D1","#DBD0BB","#C0B29B","#A2937D","#80715E","#605345","#453C32","#302922","#211C17"]),
        family("signal", "Survey orange", ["#FFF0E8","#FFE1D0","#FFC3A6","#FFA077","#FF7D55","#FF613C","#D74624","#AF3318","#852914","#641F12","#42150B"]),
      ],
      swatches: [
        {id:"water",name:"Deep water",color:deep,on:chalk,category:"primary",span:2,usage:"Shared visual ground: covers, long-range signage, survey records."},
        {id:"shell",name:"Shell",color:chalk,on:deep,category:"primary",usage:"The default reading and print surface. Warm, never bright white."},
        {id:"orange",name:"Survey orange",color:signal,on:deep,category:"secondary",usage:"Marks a find, route or next action. A signal, not decoration."},
      ],
    },
    theme: { default: "system", light, dark },
    typography: { display:"var(--font-littoral)", text:"var(--font-littoral)", mono:"ui-monospace, SFMono-Regular, Consolas, monospace",
      families: [
        {id:"display",name:"Manrope",url:"https://github.com/sharanda/manrope",note:"Sharp aperture, generous counters. Use 730 for editorial titles."},
        {id:"text",name:"Manrope",note:"Use 430 for long-form English reading."},
        {id:"mono",name:"System monospace",note:"For coordinates, specimen numbers and timestamps only."},
      ],
      weights: [{name:"Reading",weight:430},{name:"Label",weight:600},{name:"Headline",weight:730},{name:"Cover",weight:760}],scale,
    },
    logo: {
      logotype:{onLight:"/brand/littoral-wordmark-deep.svg",onDark:"/brand/littoral-wordmark-shell.svg",aspect:578/76,altText:"Littoral"},
      brandmark:{onLight:"/brand/littoral-aperture-deep.svg",onDark:"/brand/littoral-aperture-shell.svg",aspect:100/68,altText:"Littoral tidal aperture"},
      favicon:"/favicon.svg",clearspace:{unit:"the height of the artwork",ratio:0.5},
      minSize:{digital:"124 px wide",print:"30 mm wide"},
      colorways:[{id:"standard",fg:deep,bg:chalk,label:"Shell field"},{id:"reverse",fg:chalk,bg:deep,label:"Deep-water field"},{id:"signal",fg:deep,bg:signal,label:"Survey field"}],
    },
    contact:{},
    downloads:[
      {id:"identity-files",label:"Identity assets",href:"/brand/littoral-identity.zip",format:"ZIP",note:"Vector wordmark, aperture, swatches and production notes."},
      {id:"wordmark",label:"Primary wordmark",href:"/brand/littoral-wordmark-deep.svg",format:"SVG",note:"Deep-water version for light surfaces."},
      {id:"poster",label:"Field Notes poster",href:"/brand/littoral-poster.svg",format:"SVG",note:"An editable portrait layout specimen."},
    ],
    localeOverrides: { ar: {
      meta:{tagline:"محطة للرصد الساحلي",documentTitle:"نرصد الحافّة.",description:"دليل الهوية البصرية لمحطة ليتورال الخيالية للرصد الساحلي: عناصر الهوية، وتطبيقاتها، وملفاتها الأصلية."},
      colors:{palette:[{id:"deep",name:"مياه عميقة"},{id:"chalk",name:"صَدَف"},{id:"signal",name:"برتقالي الرصد"}],
        swatches:[
          {id:"water",name:"مياه عميقة",usage:"الخلفية الأساسية للأغلفة واللافتات وسجلّات الرصد."},
          {id:"shell",name:"صَدَف",usage:"سطح دافئ للقراءة والمطبوعات."},
          {id:"orange",name:"برتقالي الرصد",usage:"لتحديد موضع أو مسار أو إجراء. ليس للزينة."},
        ]},
      typography:{display:"var(--font-littoral-ar)",text:"var(--font-littoral-ar)",
        families:[{id:"display",name:"Noto Sans Arabic",note:"خط للعناوين العربية يظل واضحًا على اللافتات."},{id:"text",name:"Noto Sans Arabic",note:"للشروح، والملاحظات الميدانية، والقراءة المطوّلة."},{id:"mono",name:"خط أحادي المسافة",note:"للإحداثيات، وأرقام العينات، والتوقيت."}],
        weights:[{name:"قراءة",weight:430},{name:"تسمية",weight:600},{name:"عنوان",weight:730},{name:"غلاف",weight:760}],
        scale:[
          {id:"display-plus",name:"الغلاف",sample:"نرصد الحافّة",role:"للأغلفة والملصقات."},
          {id:"display-1",name:"العنوان",sample:"الساحل ليس خطًا",role:"لافتتاح الصفحات والمعارض."},
          {id:"display-2",name:"عنوان القسم",sample:"ملامح التغيّر",role:"لعناوين الفصول القصيرة."},
          {id:"title-1",name:"عنوان فرعي",sample:"قراءة الساحل",role:"لعناوين الأقسام والأشكال."},
          {id:"title-2",name:"عنوان مجموعة",sample:"حفظ العينات",role:"لعناوين مجموعات الإجراءات."},
          {id:"body",name:"نص القراءة",sample:"نرصد أولًا، ثم نسجّل.",role:"للأدلّة والنصوص المطوّلة."},
          {id:"caption",name:"تعليق",sample:"المحطة 04، الجَزْر",role:"للتعليقات والأبعاد ونسب الأعمال."},
          {id:"signal-1",name:"تسمية",sample:"السجلّ الميداني 001",role:"للتسميات القصيرة."},
        ],
      },
      logo:{clearspace:{unit:"ارتفاع الشعار"},colorways:[{id:"standard",label:"خلفية صَدَف"},{id:"reverse",label:"خلفية مياه عميقة"},{id:"signal",label:"خلفية برتقالي الرصد"}]},
      downloads:[{id:"identity-files",label:"ملفات الهوية",note:"الشعار، والعلامة، ولوحة الألوان، وملاحظات الإنتاج."},{id:"wordmark",label:"الشعار النصّي الأساسي",note:"النسخة الداكنة للخلفيات الفاتحة."},{id:"poster",label:"ملصق السجلّ الميداني",note:"نموذج ملصق رأسي قابل للتحرير."}],
    } },
  },
  navigation:{numbering:true},
  i18n:{defaultLocale:"en",locales:[{code:"en",label:"English",dir:"ltr"},{code:"ar",label:"العربية",dir:"rtl"}],hideDefaultLocalePrefix:false,parser:"dir",fallbackLocale:null},
  seo:{og:{enabled:false}},
});
