import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const X=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const Rx=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},NE={e:'#N/A'},J={e:'#NUM!'},M={e:'#NAME?'},Y={e:'#CIRC!'};
const e=v=>v&&v.e;
const N=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(e(v))throw v;if(typeof v==='boolean')return+v;const m=Rx.exec(v);if(!m)throw V;return m[2]?+m[1]/100:+m[1]};
const T=v=>{if(typeof v==='string')return v;if(v==null)return'';if(e(v))throw v;return typeof v==='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15))};
const U=v=>{if(typeof v==='boolean')return v;if(e(v))throw v;if(v===null)return false;if(typeof v==='number')return v!==0;const s=v.toUpperCase();return s==='TRUE'?true:s==='FALSE'?false:(()=>{throw V})()};
const K=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const B=(a,b)=>a===null?(typeof b==='number'?0:typeof b==='string'?'':false):a;
const Q=(a,b)=>{if(e(a))throw a;if(e(b))throw b;a=B(a,b);b=B(b,a);const x=K(a),y=K(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const Z=x=>isFinite(x)?x:J;
function P(s){
 const t=[];let m,j=0;X.lastIndex=0;
 while(X.lastIndex<s.length&&(m=X.exec(s)))t.push(m);
 const op=v=>t[j]?.[5]===v;
 const OP=['^','*/','+-','&','=<> < > <= >='];
 const prim=()=>{
  const x=t[j++];
  if(x[1])return[0,+x[1]];
  if(x[2])return[0,x[2].slice(1,-1).replaceAll('""','"')];
  if(x[3]){const[a,b]=x[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)&31,+s.slice(1)]);if(!b)return[1,a[0],a[1],a[0],a[1]];return[2,a[0],a[1],b[0],b[1]]}
  if(x[4]){const w=x[4].toUpperCase();if(!op('('))return w==='TRUE'?[0,true]:w==='FALSE'?[0,false]:[3,w];const A=[];for(j++;!op(')');op(',')&&j++)A.push(ex(4));j++;return[4,w,A]}
  const y=ex(4);j++;return y;
 };
 const un=()=>{let a=op('-')||op('+')?[5,t[j++][5],un()]:prim();for(;op('%');j++)a=[5,'%',a];return a};
 const ex=l=>{let a=l?ex(l-1):un();while(t[j]&&OP[l].includes(t[j][5]))a=[6,t[j++][5],a,l?ex(l-1):un()];return a};
 return ex(4);
}
function w(text){
 const C=new Map(),L=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)&31,r=+ref.slice(1),x={};
  if(s[0]==='='){x.a=P(s.slice(1));L.push([ref,c,r])}
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  C.set(r*32+c,x);
 }
 const st=[];
 const g=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.v!==undefined)return x.v;if(x.b){for(let i=st.indexOf(x);i<st.length;i++)st[i].c=1;return Y}x.b=1;st.push(x);try{x.v=E(x.a)??0}catch(e){x.v=e}x.b=0;st.pop();if(x.c)x.v=Y;return x.v};
 const rc=n=>n[0]&&n[0]<3?n.slice(1):null;
 const A=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(c,r));return o};
 const G=(a,f)=>{const o=[];for(const x of a){const q=rc(x);if(q){for(const v of A(q)){if(e(v))throw v;if(typeof v==='number')o.push(v)}}else o.push(N(E(x)))}return f(o)};
 const u=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||e(x)||K(x)!==K(v))continue;const o=Q(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
 const H=(a,i)=>Math.trunc(N(E(a[i])));
 const S=(a,l)=>{const t=T(E(a[0]));const n=a[1]?H(a,1):1;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)};
 const p=(a,k)=>{let n=N(E(a[0]))|0;if(n<61||n>2958465)return J;const d=new Date((n-25569)*86400000);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const F={
  SUM:[0,,a=>G(a,x=>Z(x.reduce((s,y)=>s+y,0)))],
  AVERAGE:[0,,a=>G(a,x=>x.length?Z(x.reduce((s,y)=>s+y,0)/x.length):D)],
  MIN:[0,,a=>G(a,x=>x.reduce((m,y)=>y<m?y:m,x[0]??0))],
  MAX:[0,,a=>G(a,x=>x.reduce((m,y)=>y>m?y:m,x[0]??0))],
  COUNT:[0,,a=>{let n=0;for(const x of a){const q=rc(x);if(q)for(const v of A(q))n+=typeof v==='number';else{const v=E(x);if(typeof v==='number'||typeof v==='boolean'||typeof v==='string'&&Rx.test(v))n++}}return n}],
  IF:[2,3,a=>{const c=U(E(a[0]));return c?E(a[1]):a[2]?E(a[2]):false}],
  VLOOKUP:[3,4,a=>{const v=E(a[0]);if(e(v))return v;if(v===null)return NE;const q=rc(a[1]);if(!q)return V;const c=H(a,2);const ap=a[3]?U(E(a[3])):true;if(c<1||c>q[2]-q[0]+1)return c<1?V:R;const k=u(v,A([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?NE:g(q[0]+c-1,q[1]+k)}],
  INDEX:[2,3,a=>{const q=rc(a[0]);if(!q)return V;let r=H(a,1);let c=1;if(a[2])c=H(a,2);else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1||r>q[3]-q[1]+1||c>q[2]-q[0]+1)return r<1||c<1?V:R;return g(q[0]+c-1,q[1]+r-1)}],
  MATCH:[2,3,a=>{const v=E(a[0]);if(e(v))return v;if(v===null)return NE;const q=rc(a[1]);if(!q)return V;let t=1;if(a[2])t=Math.sign(H(a,2));if(q[1]!==q[3]&&q[0]!==q[2])return NE;const k=u(v,A(q),t);return k<0?NE:k+1}],
  CONCAT:[0,,a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?A(q):[E(x)])s+=T(v)}return s}],
  LEFT:[1,2,a=>S(a,1)],RIGHT:[1,2,a=>S(a,0)],
  LEN:[1,1,a=>T(E(a[0])).length],
  DATE:[3,3,a=>{const y=H(a,0),m=H(a,1),d=H(a,2);if(y<1900||y>9999)return J;const s=(Date.UTC(y,m-1,d)+2209161600000)/86400000;return s<61||s>2958465?J:s}],
  YEAR:[1,1,a=>p(a,0)],MONTH:[1,1,a=>p(a,1)],DAY:[1,1,a=>p(a,2)],
 };
 function E(n){
  const k=n[0];
  if(k===0)return n[1];
  if(k===1)return g(n[1],n[2]);
  if(k===2)return V;
  if(k===3)return M;
  if(k===5){const x=E(n[2]);if(n[1]==='+')return x;const y=N(x);return n[1]<'-'?y/100:y===0?0:-y}
  if(k===4){const f=F[n[1]];if(!f||!f[2])return M;const a=n[2];if(a.length<f[0]||f[1]!==undefined&&a.length>f[1])return V;return f[2](a)}
  const op=n[1],a=E(n[2]),b=E(n[3]);
  if(op==='&')return T(a)+T(b);
  if('=<>'.includes(op[0])){const o=Q(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
  const x=N(a),y=N(b);
  if(op==='/')return y===0?D:Z(x/y);
  if(op==='^'){if(x===0&&y===0)return J;if(x===0&&y<0)return D;return Z(Math.pow(x,y))}
  return Z(op==='+'?x+y:op==='-'?x-y:x*y);
 }
 const W=v=>e(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+(v||0);
 return L.map(o=>o[0]+'\t'+W(g(o[1],o[2]))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){
 fs.mkdirSync(O+'/'+id,{recursive:true});
 fs.writeFileSync(O+'/'+id+'/values.txt',w(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
