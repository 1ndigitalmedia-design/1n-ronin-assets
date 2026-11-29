import { minify } from 'terser'; import JsObf from 'javascript-obfuscator';
import { gzipSync } from 'node:zlib'; import fs from 'node:fs'; import path from 'node:path';
const ROOT='/home/user/1n-ronin-assets'; const allow=JSON.parse(fs.readFileSync('allowlist.json'));
const GH=/https:\/\/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@[0-9a-f]{7,40}\//g;
const gz=x=>gzipSync(Buffer.from(x)).length;
const light={compact:true,controlFlowFlattening:false,deadCodeInjection:false,debugProtection:false,disableConsoleOutput:false,selfDefending:false,stringArray:true,stringArrayThreshold:0.75,stringArrayEncoding:['none'],rotateStringArray:true,identifierNamesGenerator:'mangled',renameGlobals:false,simplify:true,splitStrings:false,transformObjectKeys:false,unicodeEscapeSequence:false};
const heavy={...light,stringArrayEncoding:['base64'],stringArrayThreshold:1};
const CRIT=/ronin|samurai|video|floating|menu-close|n1-header|site-wix|global-shell|gsap|vault|site-markup|career|n1-(kreatif|e-ticaret|sosyal|reklam|uiux|yapay|uygulama|kisaca|markalar|yasal|site-v|insan)/i;
const rows=[];
for(const rel of allow.js){const base=path.basename(rel);const m=(await minify(rel && fs.readFileSync(path.join(ROOT,rel),'utf8').replace(GH,'X/'),{compress:{passes:2},mangle:true})).code;
 const gm=gz(m);let gl='-',gh2='-';try{gl=Math.round((gz(JsObf.obfuscate(m,light).getObfuscatedCode())/gm-1)*100);}catch{}try{gh2=Math.round((gz(JsObf.obfuscate(m,heavy).getObfuscatedCode())/gm-1)*100);}catch{}
 rows.push({base,crit:CRIT.test(base)?'K':'·',gm:Math.round(gm/1024),gl,gh2});}
rows.sort((a,b)=>a.gl-b.gl);
console.log('dosya                              kritik  gzip(min)KB  light+%  heavy+%');
for(const r of rows)console.log(r.base.padEnd(34),'  '+r.crit+'      '+String(r.gm).padStart(6)+'      '+String(r.gl).padStart(5)+'    '+String(r.gh2).padStart(5));
const cand=rows.filter(r=>r.crit==='·'&&r.gl!=='-'&&r.gl<=12);
console.log('\nLIGHT obf uygun (kritik değil, gzip +%12 altı):',cand.length,cand.map(r=>r.base).join(', '));
