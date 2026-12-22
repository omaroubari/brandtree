import { writeFile } from "node:fs/promises";

// Shapes are authored vectors; no font is required to render either mark.
const deep="#101E27", shell="#F2ECDD", signal="#FF613C";
const aperture="M0 0H100L78 28H0ZM22 40H100V68H0Z";
const paths=[
 "M0 0H15V61H54V76H0Z",
 "M0 0H15V76H0Z",
 "M0 0H67V15H41V76H26V15H0Z",
 "M0 0H67V15H41V76H26V15H0Z",
 "M15 0H61L76 15V61L61 76H15L0 61V15ZM21 15L15 21V55L21 61H55L61 55V21L55 15Z",
 "M0 0H56L70 14V37L56 51H53L74 76H55L34 51H15V76H0ZM15 15V36H50L55 31V20L50 15Z",
 "M28 0H43L73 76H57L50 57H21L14 76H-2ZM26 43H45L35.5 18Z",
 "M0 0H15V61H54V76H0Z"
];
const xs=[0,70,101,183,265,357,445,524];
const word=()=>paths.map((p,i)=>`<path transform="translate(${xs[i]} 0)" d="${p}"/>`).join("");
const apertureAt=(fill,x=0,y=0,s=1)=>`<path fill="${fill}" transform="translate(${x} ${y}) scale(${s})" d="${aperture}"/>`;
const wordAt=(fill,x=0,y=0,s=1)=>`<g fill="${fill}" fill-rule="evenodd" transform="translate(${x} ${y}) scale(${s})">${word()}</g>`;
const svg=(vb,content)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${content}</svg>\n`;
const type=(x,y,s,txt,color=deep,attrs="")=>`<text x="${x}" y="${y}" font-family="Manrope, Arial, sans-serif" font-size="${s}" fill="${color}" ${attrs}>${txt}</text>`;
const mono=(x,y,s,txt,color=deep,attrs="")=>`<text x="${x}" y="${y}" font-family="monospace" font-size="${s}" fill="${color}" ${attrs}>${txt}</text>`;
for (const [name,color] of [["deep",deep],["shell",shell]]) {
 await writeFile(`public/brand/littoral-wordmark-${name}.svg`,svg("0 0 578 76",wordAt(color)));
 await writeFile(`public/brand/littoral-aperture-${name}.svg`,svg("0 0 100 68",apertureAt(color)));
}
await writeFile("public/favicon.svg",svg("0 0 100 100",`<rect width="100" height="100" rx="16" fill="${deep}"/>${apertureAt(signal,17,27,.66)}`));

const shoreline=(w,h,n=15)=>Array.from({length:n},(_,i)=>`<path d="M-80 ${h*.29+i*24} C${w*.12} ${h*.10+i*26} ${w*.24} ${h*.77+i*12} ${w*.44} ${h*.58+i*15} S${w*.73} ${h*.13+i*19} ${w+80} ${h*.62+i*27}"/>`).join("");
const poster=(background=deep,ink=shell)=>`
<rect width="560" height="760" fill="${background}"/>
<path d="M31 27H529M31 721H529" stroke="${ink}" stroke-opacity=".55"/>
${wordAt(ink,31,47,.26)}
${mono(529,62,11,"FIELD NOTES / 01",ink,'text-anchor="end"')}
<g fill="none" stroke="${ink}" stroke-width=".7" opacity=".42" transform="translate(0 110)">${shoreline(560,420,15)}</g>
<path d="M31 433H529M429 146V624" stroke="${ink}" stroke-opacity=".28" stroke-dasharray="2 6"/>
<circle cx="429" cy="433" r="17" fill="${signal}"/><circle cx="429" cy="433" r="4" fill="${background}"/>
${type(28,614,63,"Reading the",ink,'font-weight="800" letter-spacing="-5"')}
${type(27,671,63,"moving shore.",ink,'font-weight="800" letter-spacing="-5"')}
${mono(31,742,10,"LITTORAL / COASTAL FIELD STATION",ink)}
${mono(529,742,10,"SERIES 001—012",ink,'text-anchor="end"')}
`;
await writeFile("public/brand/littoral-poster.svg",svg("0 0 560 760",poster()));
await writeFile("public/brand/littoral-poster-mockup.svg",svg("0 0 1320 880",`
<defs><filter id="drop" x="-40%" y="-30%" width="200%" height="190%"><feDropShadow dx="10" dy="20" stdDeviation="20" flood-color="#100f0d" flood-opacity=".30"/></filter><clipPath id="p1"><rect width="560" height="760"/></clipPath><clipPath id="p2"><rect width="560" height="760"/></clipPath><pattern id="desk" x="0" y="0" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M1 4h1M7 9h1M5 2h1" stroke="#a49c84" opacity=".27"/></pattern></defs>
<rect width="1320" height="880" fill="#cfc5b0"/><rect width="1320" height="880" fill="url(#desk)"/>
<g transform="translate(223 127) rotate(-8 245 323) scale(.87)" filter="url(#drop)"><g clip-path="url(#p1)">${poster()}</g></g>
<g transform="translate(649 149) rotate(7 231 313) scale(.80)" filter="url(#drop)"><g clip-path="url(#p2)">${poster(shell,deep)}</g></g>
`));
await writeFile("public/brand/littoral-fieldkit.svg",svg("0 0 1320 880",`
 <defs><filter id="shade" x="-40%" y="-40%" width="200%" height="210%"><feDropShadow dx="10" dy="22" stdDeviation="20" flood-color="#0c0d0d" flood-opacity=".45"/></filter>
 <pattern id="paper" x="0" y="0" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M1 4h1M7 8h1M5 2h1" stroke="#ffffff" opacity=".12"/></pattern></defs>
 <rect width="1320" height="880" fill="#29404b"/><rect width="1320" height="880" fill="url(#paper)"/>
 <g filter="url(#shade)" transform="translate(231 114) rotate(-10 210 302)">
   <rect width="391" height="608" rx="4" fill="#D2C5AD"/><rect x="0" y="0" width="380" height="601" rx="5" fill="${shell}"/>
   <path d="M14 0V601" stroke="#A79B83" stroke-opacity=".7"/><path d="M34 87H346M34 559H346" stroke="${deep}" opacity=".45"/>
   ${wordAt(deep,34,38,.275)}
   ${mono(345,49,12,"01 / 12",deep,'text-anchor="end"')}
   ${apertureAt(deep,35,170,3.1)}
   <path d="M35 275h309" stroke="${signal}" stroke-width="4"/>
   ${type(29,503,47,"Field notebook",deep,'font-weight="800" letter-spacing="-3"')}
   ${mono(36,581,11,"LITTORAL / COASTAL FIELD STATION")}
 </g>
 <g filter="url(#shade)" transform="translate(728 111) rotate(8 210 180)">
   <rect width="356" height="220" fill="${signal}"/><path d="M20 50H336M20 151H336" stroke="${deep}" opacity=".6"/>
   ${wordAt(deep,20,19,.19)}${mono(336,30,10,"ENTRY / 04",deep,'text-anchor="end"')}
   ${type(17,110,46,"North pier",deep,'font-weight="800" letter-spacing="-2"')}
   ${mono(20,175,11,"SAMPLE COLLECTION  /  AUTHORIZED STAFF")}
   ${apertureAt(deep,297,175,.38)}
 </g>
 <g filter="url(#shade)" transform="translate(744 430) rotate(6 173 107)">
   <rect width="335" height="202" rx="4" fill="${deep}"/><rect x="11" y="11" width="313" height="180" fill="none" stroke="#54727d"/>
   ${apertureAt(signal,26,30,.67)}${mono(27,109,13,"SAMPLE  04.12.026",shell)}
   ${mono(27,143,11,"SECTOR C   •   SURFACE",shell)}${mono(27,166,10,"RETURN WITH OBSERVATION LOG",shell)}
   <path d="M265 145v22m5-22v22m3-22v22m5-22v22m4-22v22m7-22v22m3-22v22m6-22v22m5-22v22" stroke="${shell}" stroke-width="2"/>
 </g>
`));
await writeFile("public/brand/littoral-wayfinding.svg",svg("0 0 1320 800",`
<defs><filter id="s" x="-30%" y="-20%" width="170%" height="170%"><feDropShadow dx="16" dy="21" stdDeviation="22" flood-color="#554C40" flood-opacity=".35"/></filter>
<pattern id="concrete" x="0" y="0" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M3 2h1M10 9h1M5 11h1" stroke="#777060" opacity=".29"/></pattern></defs>
<rect width="1320" height="800" fill="#b7ad9a"/><rect width="1320" height="800" fill="url(#concrete)"/>
<path d="M130 0V800M1190 0V800" stroke="#908879" stroke-width="2"/>
<g filter="url(#s)" transform="translate(197 197)">
 <rect width="926" height="394" rx="2" fill="${deep}"/><path d="M32 71H894M32 301H894" stroke="#537381"/>
 ${wordAt(shell,34,27,.35)}${mono(893,53,15,"LITTORAL / SITE 04",shell,'text-anchor="end"')}
 ${type(28,208,98,"Field station",shell,'font-weight="800" letter-spacing="-6"')}
 ${type(32,267,31,"Observation deck + sample drop",shell,'font-weight="600"')}
 <path d="M752 163h116m-48-48 48 48-48 48" stroke="${signal}" stroke-width="13" fill="none"/>
 ${mono(33,350,16,"NORTH PIER    120 M",shell)}${apertureAt(signal,821,324,.72)}
</g>`));
await writeFile("public/brand/littoral-swatch-values.json",JSON.stringify({name:"Littoral",deepWater:deep,shell,surveyOrange:signal},null,2)+"\n");
await writeFile("public/brand/ASSET-NOTES.txt",`LITTORAL / Field manual 1.0\nFictional coastal field station. Original identity specimen.\n\nUse the unmodified vector files. Deep Water on Shell, Shell on Deep Water, or Deep Water on Survey Orange are the approved combinations. Keep one half the artwork height clear on all sides. Wordmark minimum width: 124 px / 30 mm. Aperture minimum width: 22 px / 6 mm.\n\nType: Manrope (SIL OFL 1.1), Noto Sans Arabic (SIL OFL 1.1). The mark and wordmark are outlined SVG and require no fonts.\n`);

for (const locale of ["en","ar"]) {
  const ar=locale==="ar";
  // Artwork height 76, with 38 on all sides. Coordinates are actual geometry.
  const L=91, T=108, X=38, W=578, H=76;
  await writeFile(`public/brand/clear-space-${locale}.svg`,svg("0 0 850 338",`
    <rect width="850" height="338" fill="${shell}"/>
    <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="#b9a998" stroke-width="1" opacity=".5"/></pattern></defs>
    <rect x="${L-X}" y="${T-X}" width="${W+2*X}" height="${H+2*X}" fill="url(#hatch)" stroke="#ad9d87" stroke-dasharray="5 4"/>
    <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="${shell}" stroke="#ad9d87" stroke-dasharray="4 4"/>
    ${wordAt(deep,L,T)}
    <path d="M745 108h15m-8 0v76m-7 0h15M701 70h12m-6 0v38m-6 0h12M701 184h12m-6 0v38m-6 0h12M53 235v13m0-7h38m0-6v13M669 235v13m0-7h38m0-6v13" fill="none" stroke="#9d3217" stroke-width="1.5"/>
    ${mono(769,151,14,"H",deep)}${mono(716,93,13,"½H",deep)}${mono(716,209,13,"½H",deep)}
    ${mono(58,264,13,"½H",deep)}${mono(674,264,13,"½H",deep)}
    ${ar?type(795,304,22,"المساحة الخالية",deep,'text-anchor="end" font-weight="700"'):mono(53,304,15,"CLEAR SPACE  /  ARTWORK HEIGHT H",deep)}
  `));
}
