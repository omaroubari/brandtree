import { readFile, writeFile } from "node:fs/promises";

// Brandtree has no project-level cover stylesheet entry yet. Decorate its two
// generated locale covers without changing the shared runtime or replacing routes.
const versions = {
  en: { edition:"LITTORAL / FIELD MANUAL 01", intro:"A coastal observation station. A field manual for the place where land and water trade ground.", action:"Open the manual", footer:"IDENTITY SYSTEM / V1.0"},
  ar: { edition:"ليتورال / الدليل الميداني 01", intro:"هوية محطة للرصد الساحلي. دليلٌ للمكان الذي يتبادل فيه الماء واليابس حدودهما.", action:"افتح الدليل", footer:"دليل الهوية / الإصدار 1.0"},
};
for (const [locale,copy] of Object.entries(versions)) {
  const file=new URL(`../dist/${locale}/index.html`,import.meta.url);
  const html=await readFile(file,"utf8");
  if (!html.includes("cover__title") || !html.includes("cover__mark") || !html.includes("</head>")) throw Error(`Brandtree cover changed: ${locale}`);
  if (html.includes("littoral-cover.css")) continue;
  const result=html
    .replace("</head>",`<link rel="stylesheet" href="/brand/littoral-cover.css"></head>`)
    .replace(/(<div[^>]*class="cover__mark[^"]*"[^>]*>)/u,`$1<span class="littoral-edition">${copy.edition}</span>`)
    .replace(/(<h1[^>]*class="cover__title[^"]*"[^>]*>[\s\S]*?<\/h1>)/u,`$1<div class="littoral-cover-intro"><p>${copy.intro}</p><a href="/${locale}/field-station/">${copy.action}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 12.5L12.5 3M5.5 3h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>`)
    .replace(/<section aria-labelledby="contact-title">[\s\S]*?<\/section>/u,"")
    .replace(/(<span[^>]*class="cover__foot-mid[^"]*"[^>]*>)[\s\S]*?<\/span>/u,`$1${copy.footer}</span>`);
  if (!result.includes("littoral-edition") || !result.includes("littoral-cover-intro")) throw Error(`Cover styling was not attached: ${locale}`);
  await writeFile(file,result);
}
