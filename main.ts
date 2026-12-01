import fs from'node:fs';
const isE=v=>!!v&&v[0]==='#';
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function lx(s){const o=[];let a=0;while(a<s.length){TK.lastIndex=a;const m=TK.exec(s);if(!m)break;a=TK.lastIndex;if(m[1]!==undefined)o.push(['n',+m[1]]);else if(m[2]!==undefined)o.push(['n',m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3]!==undefined){const p=m[3].replaceAll('$','').split(':'),x=p[0],c=x.charCodeAt(0)-64,r=+x.slice(1);if(p[1]===undefined)o.push(['r',c,r]);else{const y=p[1],d=y.charCodeAt(0)-64,e=+y.slice(1);o.push(['g',Math.min(c,d),Math.min(r,e),Math.max(c,d),Math.max(r,e)])}}else if(m[4]!==undefined)o.push(['w',m[4].toUpperCase()]);else o.push(['o',m[5]])}return o}
function ps(s){const t=lx(s);let i=0;const is=v=>t[i]&&t[i][0]==='o'&&t[i][1]===v;const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};const pe=p=>{let a=un(),o;while(is('%')){i++;a=['p',a]}while((o=PR[t[i]&&t[i][1]]??0)>=p){a=['b',t[i++][1],a,pe(o+1)]}return a};const pr=()=>{const x=t[i++];if(!x)throw 0;if(x[0]==='n')return['l',x[1]];if(x[0]==='r'||x[0]==='g')return x;if(x[0]==='w'){if(is('(')){i++;const a=[];while(!is(')')){a.push(pe(1));if(!is(','))break;i++}if(!is(')'))throw 0;i++;return['f',x[1],a]}if(/^(TRUE|FALSE)$/.test(x[1]))return['l',x[1][0]==='T'];return['w',x[1]]}if(x[1]==='('){const e=pe(1);if(!is(')'))throw 0;i++;return e}throw 0};const un=()=>is('-')||is('+')?['u',t[i++][1],un()]:pr();const r=pe(1);if(t[i])throw 0;return r}
const EP=Date.UTC(1899,11,30);
function run(tx){
const at={},cs=[];
for(const ln of tx.trimEnd().split('\n')){const q=ln.split('\t'),m=/^([A-Z])(\d+)$/.exec(q[0]);if(q.length<2||!m)throw 0;const c=m[1].charCodeAt(0)&31,r=+m[2],ct=q[1],f=ct[0]==='=';const cl={c,r,f,a:f?ps(ct.slice(1)):null,v:f?undefined:ct[0]==="'"?ct.slice(1):ct==='TRUE'?true:ct==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct,ref:m[0]};cs.push(cl);at[r*32+c]=cl}
const fl=cs.filter(x=>x.f);
const deps=f=>{const o=[];const w=n=>{const k=n[0];if(k==='r'){const y=at[n[2]*32+n[1]];if(y&&y.f)o.push(y)}else if(k==='g'){for(const y of fl)if(y.c>=n[1]&&y.c<=n[3]&&y.r>=n[2]&&y.r<=n[4])o.push(y)}else if(k==='b'){w(n[2]);w(n[3])}else if(k==='u')w(n[2]);else if(k==='p')w(n[1]);else if(k==='f')for(const a of n[2])w(a)};w(f.a);return o};
const cyc=f=>{const sn=new Set([f]),st=[f];while(st.length){const v=st.pop();for(const w of deps(v)){if(w===f)return true;if(!sn.has(w)){sn.add(w);st.push(w)}}}return false};for(const f of fl)if(cyc(f))f.g=true;
const fin=x=>isFinite(x)?x:'#NUM!';
const tn=v=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?v?1:0:(m=>m?m[2]==='%'?+m[1]/100:+m[1]:'#VALUE!')(NR.exec(v));
const tt=v=>isE(v)?v:typeof v==='string'?v:v===null?'':typeof v==='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const tb=v=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:'#VALUE!')(v.toUpperCase());
const it=a=>{const v=tn(ev(a));return isE(v)?v:Math.trunc(v)};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const ord=(a,b)=>{if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const vl=(c,r)=>{const x=at[r*32+c];if(!x)return null;if(!x.f)return x.v;if(x.g)return'#CIRC!';if(x.v!==undefined)return x.v;const v=ev(x.a);return x.v=v===null?0:v};
const rc=n=>n[0]==='g'?n.slice(1):n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
const co=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(vl(c,r));return o};
const nm=a=>{const o=[];for(const x of a){const q=rc(x);if(q){for(const v of co(q)){if(isE(v))return v;if(typeof v==='number')o.push(v)}}else{const v=tn(ev(x));if(isE(v))return v;o.push(v)}}return o};
const lk2=a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return'#N/A';const q=rc(a[1]);if(!q)return'#VALUE!';return[v,q]};
const sd=(a,l)=>{const t=tt(ev(a[0]));if(isE(t))return t;const n=a.length===2?it(a[1]):1;if(isE(n))return n;if(n<0)return'#VALUE!';return l?t.slice(0,n):n===0?'':t.slice(-n)};
const pt=(a,k)=>{let n=tn(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return'#NUM!';const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const F={
SUM:a=>{const x=nm(a);return isE(x)?x:fin(x.reduce((s,v)=>s+v,0))},
AVERAGE:a=>{const x=nm(a);if(isE(x))return x;return x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):'#DIV/0!'},
MIN:a=>{const x=nm(a);if(isE(x))return x;return x.length?Math.min(...x):0},
MAX:a=>{const x=nm(a);if(isE(x))return x;return x.length?Math.max(...x):0},
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of co(q))if(typeof v==='number')n++;continue}const v=ev(x);if(v!==null&&!isE(tn(v)))n++}return n},
IF:a=>{const c=tb(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{const x=lk2(a);if(isE(x))return x;const q=x[1],v=x[0],c=it(a[2]);if(isE(c))return c;const p=a.length===4?tb(ev(a[3])):true;if(isE(p))return p;if(c<1)return'#VALUE!';if(c>q[2]-q[0]+1)return'#REF!';const k=lk(v,co([q[0],q[1],q[0],q[3]]),p?1:0);if(k<0)return'#N/A';return vl(q[0]+c-1,q[1]+k)},
INDEX:a=>{const q=rc(a[0]);if(!q)return'#VALUE!';let r=it(a[1]);if(isE(r))return r;let c=1;if(a.length===3){c=it(a[2]);if(isE(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return'#VALUE!';if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return'#REF!';return vl(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{const x=lk2(a);if(isE(x))return x;const q=x[1],v=x[0];let t=1;if(a.length===3){const y=it(a[2]);if(isE(y))return y;t=Math.sign(y)}if(q[1]!==q[3]&&q[0]!==q[2])return'#N/A';const k=lk(v,co(q),t);return k<0?'#N/A':k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?co(q):[ev(x)]){const t=tt(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>sd(a,true),
RIGHT:a=>sd(a,false),
LEN:a=>{const t=tt(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{const p=[];for(const x of a){const v=it(x);if(isE(v))return v;p.push(v)}const[y,m,d]=p;if(y<1900||y>9999)return'#NUM!';const s=(Date.UTC(y,m-1,d)-EP)/864e5;if(s<61||s>2958465)return'#NUM!';return s},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2)};
const bn=(op,a,b)=>{if(op==='&'){const s=tt(a),t=tt(b);return isE(s)?s:isE(t)?t:s+t}if(/^[=<>]/.test(op)){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}const x=tn(a),y=tn(b);if(isE(x))return x;if(isE(y))return y;if(op==='/')return y===0?'#DIV/0!':fin(x/y);if(op==='^'){if(x===0)return y===0?'#NUM!':y<0?'#DIV/0!':0;const p=x**y;return p!==p?'#NUM!':fin(p)}return fin(op==='+'?x+y:op==='-'?x-y:x*y)};
const ev=n=>{switch(n[0]){case'l':return n[1];case'r':return vl(n[1],n[2]);case'g':case'w':return n[0]==='g'?'#VALUE!':'#NAME?';case'u':{const v=ev(n[2]);if(n[1]==='+')return v;const x=tn(v);return isE(x)?x:x===0?0:-x}case'p':{const x=tn(ev(n[1]));return isE(x)?x:x/100}case'f':{const f=F[n[1]];return f===undefined?'#NAME?':f(n[2])}case'b':return bn(n[1],ev(n[2]),ev(n[3]))}throw 0};
const fm=v=>isE(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':typeof v==='string'?JSON.stringify(v):''+v;
return fl.map(x=>x.ref+'\t'+fm(vl(x.c,x.r))).join('\n')+'\n';
}
const{MAKEFUN_INPUT_DIR:IN='/input',MAKEFUN_OUTPUT_DIR:OUT='/output'}=process.env;
for(const e of fs.readdirSync(IN,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){if(!e.isDirectory())continue;const d=OUT+'/'+e.name;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',run(fs.readFileSync(IN+'/'+e.name+'/workbook.txt','utf8')))}
