'use strict';
const $=s=>document.querySelector(s),main=$('#main'),dlg=$('#dialog');
const storage={
 get(k,d){try{return JSON.parse(localStorage.getItem('worldpost-'+k))??d}catch{return d}},
 set(k,v){try{localStorage.setItem('worldpost-'+k,JSON.stringify(v))}catch{notice(L('기기에 저장하지 못했어요.','この端末に保存できません。','Could not save on this device.'))}}
};
let unique=false;
let lang=storage.get('lang',0), tab=0,query='',region=-1,station='sent',live=null,network='wait',shown=null,toastTimer,rev=0,currentMail=[],mailBusy=false;
let saved=storage.get('saved',[]),letters=storage.get('letters',[]),incoming=storage.get('incoming',[]),draft=null;
const L=(...ss)=>ss[lang], T=x=>x[lang], itemName=it=>it.n[lang], homeTitle=()=>L('너희 나라에서도 유명해?','そっちでも有名？','Famous where you are?');
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locs=[['한국','일본','북미'],['韓国','日本','北米'],['Korea','Japan','N. America']],country=(i,l=lang)=>locs[l][i];
const language=['한국어','日本語','English'];
const labels=()=>L(['전체','간식','영화·애니','테크','문구','게임'],['すべて','お菓子','映画・アニメ','テック','文具','ゲーム'],['All','Snacks','Film & anime','Tech','Stationery','Games']);
const design={
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M2.5 12h19"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/><path d="m11 11 2 2"/>',
 pass:'<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="4.4"/><path d="M8 10h8m-4-4q-3 4 0 8 3-4 0-8M9 18h6"/>',
 mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
 lens:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',chev:'<path d="m6 9 6 6 6-6"/>',
 all:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 cookie:'<path d="M21 12a9 9 0 1 1-9-9c0 3 1 5 5 5 0 2 1 4 4 4Z"/><path d="M8 9h.2M6.8 14h.1m5-2h.1m1.2 5h.1" stroke-width="2.8"/>',
 cinema:'<path d="M3 10h18v10H3zM2 6l17-4 1 4-17 4zM7 5l3 3m3-4 3 3"/><path d="m11 13 3 2-3 2z" fill="currentColor" stroke-width="1"/>',
 tech:'<path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
 pen:'<path d="m3 21 1-5L17 3q4-1 4 4L8 20zM14 6l4 4M4 16l4 4"/>',
 game:'<path d="M8 6h8q4 0 5 6l1 5q-1 5-5 1l-2-2H9l-2 2q-4 4-5-1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.3m2-2h.3"/>',
 save:'<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4z"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 send:'<path d="M2 10 22 2l-8 20-4-8zM10 14 22 2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 check:'<path d="m4 12 5 5 11-11"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
 shuffle:'<path d="M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"/>',
 refresh:'<path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
 plane:'<path d="m2 13 8-3 1-7q1-2 2 0l1 7 8 3v2l-8-1-1 5 2 2H9l2-2-1-5-8 1Z" fill="currentColor" transform="rotate(45 12 12)"/>'
};
const ico=(k,s=20)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">${design[k]}</svg>`;
const flags=[
'<g transform="rotate(33.7 18 12)"><circle cx="18" cy="12" r="6" fill="#cf3047"/><path d="M12 12a6 6 0 0 0 12 0 3 3 0 0 0-6 0 3 3 0 0 1-6 0" fill="#184b93"/><path d="M6 9v6m1.5-6v6M9 9v6m18-6v6m1.5-6v6M30 9v6" stroke="#151a26"/><path d="M26 12h5" stroke="white" stroke-width=".5"/></g><g transform="rotate(-33.7 18 12)" stroke="#151a26"><path d="M6 9v6m1.5-6v6M9 9v6m18-6v6m1.5-6v6M30 9v6"/><path d="M6.7 12h1.6M26 12h1.6m1.7 0h1.3" stroke="white" stroke-width=".5"/></g>',
'<circle cx="18" cy="12" r="7.2" fill="#c41f3d"/>',
'<path d="M0 0h36v24H0z" fill="#bc3349"/><path stroke="white" stroke-width="1.85" d="M0 2.77h36M0 6.46h36M0 10.15h36M0 13.85h36M0 17.54h36M0 21.23h36"/><path fill="#284873" d="M0 0h17v13H0z"/><path stroke="white" stroke-width="1.1" stroke-dasharray="1 2" d="M2 2h14M3 5h13M2 8h14M3 11h13"/>'
];
function flag(i){return `<svg class="flag" aria-hidden="true" viewBox="0 0 36 24">${flags[i]}</svg>`}
const regionSelect=(val,id,all=false)=>`<label class="select">${val==-1?ico('globe',18):flag(val)}<span>${val==-1?L('모든 지역','全地域','All regions'):country(val)}</span>${ico('chev',16)}<select id="${id}" aria-label="${id==='from'?L('보내는 지역','送り元','From'):id==='to'?L('받는 지역','宛先','To'):L('추천 지역','地域','Region')}">${(all?[-1,0,1,2]:[0,1,2]).map(i=>`<option value="${i}" ${val===i?'selected':''}>${i<0?L('모든 지역','全地域','All regions'):country(i)}</option>`).join('')}</select></label>`;
function notice(s){const e=$('#toast');e.textContent=s;e.className='visible';clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.className='',3000)}
function rank(v,l=lang){return v==null?['자료 없음','データなし','No data'][l]:!v?['10위 밖','圏外','Not top 10'][l]:[v+'위',v+'位','#'+v][l]}
const btn=(a,c,cl='soft',id='')=>`<button type="button" data-act="${a}" data-id="${id}" class="${cl}">${c}</button>`;
const credit=(url="https://www.genrank.com/ko-kr/")=>`<a class="link credit" href="${url}" target="_blank" rel="noopener" lang="ko">출처: GenRank.com</a>`;
function header(){
 const path=location.pathname;
 document.documentElement.lang=languages[lang];
 const list=[['/','compass',L('문화 탐색','見つける','Explore')],['/passport','pass',L('내 여권','パスポート','Passport')],['/mail','mail',L('우편함','ポスト','Mailbox')]];
 $('#nav').innerHTML=list.map(([u,i,t],idx)=>`<a href="${u}" data-go="${u}" ${(path===u||(!idx&&path.startsWith('/discover/')))?'aria-current="page"':''}>${ico(i,20)}${t}${idx===2&&letters.some(x=>x.unread)?'<i class="dot"></i>':''}</a>`).join('');
 $('#langs').innerHTML=`<label class="select">${ico('globe',19)}${language[lang]}${ico('chev',16)}<select id="lang" aria-label="Language">${language.map((n,i)=>`<option value="${i}" ${i===lang?'selected':''}>${n}</option>`).join('')}</select></label>`;
 $('#foot').innerHTML=`<div><b>World Post</b>${credit()}</div><button data-act="about">${ico('info',17)}${L('데이터 기준과 이용 안내','データと使い方','How it works')}</button>`;
}
function searchBox(){const hint=L('브랜드나 작품을 검색해 보세요','ブランドや作品を検索','Search brands or titles');return `<form class="searchbox" id="search">${ico('lens',22)}<input id="q" value="${h(query)}" placeholder="${hint}" aria-label="${hint}" autocomplete="off"><button type="button" data-act="clear" id="clear" aria-label="${L('검색 지우기','クリア','Clear')}" ${query?'':'hidden'}>${ico('close',17)}</button><button type="submit">${L('검색','検索','Search')}</button></form>`}
const headline=()=>L('너희 나라에서도','そっちでも','Is it famous'),emphasis=()=>L('유명해?','有名？','over there?');
function explore(){
 const icons=['all','cookie','cinema','tech','pen','game'];
 main.innerHTML=`<section class="hero">
 <div class="copy"><h1>${headline()}<br><em>${emphasis()}<svg class="underline" viewBox="0 0 210 16" preserveAspectRatio="none"><path d="M2 11Q84-3 208 9 210 11 205 12 94 7 4 16Z" fill="currentColor"/></svg></em></h1>
 <p>${L('한국·일본·북미의 AI 추천을 비교하고 친구에게 엽서로 물어보세요.','3地域のAIのおすすめを比べて、友達に絵はがきを送ろう。','Compare AI picks across three regions and send a cultural postcard.')}</p>${searchBox()}</div>
 <div class="art"><svg class="trail" viewBox="0 0 660 334" fill="none" aria-hidden="true"><path d="M-9 101C63 92 98 10 60 35S84 120 175 41M478 291q57 55 135 22t25-64" stroke="#ac8965" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 7"/></svg>
 <img src="/stamps.webp" alt="${L('한국, 일본, 북미를 상징하는 우표','韓国・日本・北米の切手','Korea, Japan and North America stamps')}" fetchpriority="high"></div></section>
 <div class="filters"><div class="cats">${labels().map((n,i)=>`<button class="cat" data-act="filter" data-id="${i}" aria-pressed="${tab===i}">${ico(icons[i],18)}${n}</button>`).join('')}</div>
 <div class="right"><label class="unique"><input type="checkbox" id="unique" ${unique?"checked":""}><span></span>${L("한 지역만 추천","1地域のみ","One region only")}</label><div id="regionCtl">${regionSelect(region,'region',true)}</div></div></div>
 <div class="editionbar">${credit()}<div id="editionState" role="status" aria-live="polite"></div></div><div id="results"></div>`;
 results();
}
const savetxt=on=>on?L('여권에서 빼기','保存を解除','Remove from passport'):L('여권에 저장','保存する','Save to passport');
function saveIcon(it){let on=saved.includes(it.id);return `<button class="save" data-act="save" data-id="${it.id}" aria-pressed="${on}" aria-label="${itemName(it)} · ${savetxt(on)}" title="${savetxt(on)}">${ico('save',21)}</button>`}
function compare(it){
 const signals=it.r.map((r,i)=>metric(it,i));
 if(it.r.some(r=>r==null))return null;
 if(signals.every(x=>x&&x.n>=3)&&!live?.some(x=>x.stale)){
  const match=signals.map(d=>d.byId[it.id]>0);return match.filter(Boolean).length===1?{r:match.indexOf(true),signals}:null
 }
 return it.r.filter(Boolean).length===1?{r:bestOf(it),signals:null}:null
}
function ranks(it){
 if(unique&&location.pathname!=='/passport'){
  const a=compare(it);if(a?.signals)return '<div class="ranks">'+a.signals.map((d,i)=>'<div class="rank '+(i===a.r?'hit':'')+'">'+flag(i)+'<small>'+country(i)+'</small><b>'+d.byId[it.id]+' / '+d.n+'</b></div>').join('')+'</div>';
 }return `<div class="ranks">${it.r.map((v,i)=>`<div class="rank ${v?'hit':''}" title="${country(i)} · ${rank(v)}">${flag(i)}<small>${country(i)}</small><b>${rank(v)}</b></div>`).join('')}</div>`}
function card(it,i){return `<article class="card">
  <a href="/discover/${it.id}" data-open="${it.id}"><div class="picture"><img src="/topic-${it.t}.webp" alt="" ${i>=3?'loading="lazy"':''}></div>
  <div class="desc"><div class="sub">${T(question[it.t])}</div><h2>${itemName(it)}</h2>${ranks(it)}</div></a>${saveIcon(it)}
 </article>`}
function filterItems(){
 const q=norm(query);
 let out=items.filter(it=>(!tab||group[it.t]===tab)&&(unique?compare(it)&&(region<0||compare(it).r===region):(region<0||it.r[region]))&&(!q||[...it.a,...question[it.t],labels()[group[it.t]]].some(s=>norm(s).includes(q))));
 if(region>=0)out.sort((a,b)=>a.r[region]-b.r[region]);
 if(q||unique)return out;
 const first=new Set();return out.filter(i=>first.has(i.t)?false:first.add(i.t));
}
const grid=data=>`<div class="grid">${data.map(card).join('')}</div>`;
const empty=(ic,title,note,button)=>`<div class="empty">${ico(ic,40)}<h2>${title}</h2><p>${note}</p>${button}</div>`;
// Match two region-exclusive names within a single question. Never infer a
// missing answer from the December top ten, or treat it as a zero here.
function exchangePair(){
 if(query||unique||network!=='ok'||live.some(r=>r?.stale))return null;
 for(let t=0;t<topics.length;t++){
  if(tab&&group[t]!==tab)continue;
  const hits=[];
  for(const it of items.filter(x=>x.t===t)){
   const hit=compare(it);
   if(!hit?.signals)continue;
   const r=hit.r,d=hit.signals[r];
   if(!hits.some(x=>x.r===r))hits.push({it,r,n:d.n,count:d.byId[it.id]})
  }
  const a=hits.find(x=>region===-1||region===x.r),b=a&&hits.find(x=>x.r!==a.r);
  if(b)return [a,b]
 }
 return null
}
function updateEdition(){
 const el=$('#editionState');if(!el)return;
 const retry=()=>btn('retry',ico('refresh',15)+L('다시 시도','再試行','Retry'),'link');
 let msg;
 if(network==='wait')msg=L('세 지역의 최신 AI 답변을 확인하고 있어요…','最新の回答を確認中…','Checking recent answers…');
 else if(network==='slow')msg=L('응답이 늦어져요. 기다리는 동안 12월 순위를 볼 수 있어요.','時間がかかっています。12月の順位を表示中。','This is taking longer. December rankings are available now.');
 else if(network==='error'||network==='empty'||live?.some(x=>!x?.data||x.stale)){
  msg=(network==='empty'?L('최신 응답이 비어 있어 12월 순위를 보여 드려요.','回答がありません。12月の順位を表示中。','No answers returned. Showing December rankings.'):L('최신 AI 답변을 불러오지 못해 12월 순위를 보여 드려요.','更新できません。12月の順位を表示中。','Could not refresh AI answers. Showing December rankings.'))+' '+retry()
 }else{
  const pair=exchangePair();
  if(pair){
   const [a,b]=pair;
   const show=({it,r,count,n})=>`<button class="pick" data-open="${it.id}">${flag(r)}${country(r)}${L('에서만','のみ',' only')} <strong>${itemName(it)}</strong> <span>${count}/${n}</span></button>`;
   msg=`<div class="swap-picks"><span>${L('최근 AI 답변','直近のAI回答','Recent AI picks')}</span>${show(a)}${ico('shuffle',17)}${show(b)}${btn('exchange',ico('mail',17)+L('엽서 쓰기','書く','Write'),'postnow',a.it.id+'/'+a.r+'/'+b.r)}</div>`;
  }else msg=unique?L('세 지역의 최근 AI 언급을 비교했어요.','3地域のAI回答を比較。','Comparing recent AI mentions.'):L('카드에서 12월 순위와 최신 AI 언급을 비교하세요.','カードで12月の順位と最新回答を比較。','Open a card to compare recent mentions and December rankings.')
 }
 el.innerHTML=msg
}

function results(){
 updateEdition();
 let list=filterItems();
 const tip=unique?'<p class="uniquehint">'+(network==='wait'||network==='slow'?L('세 지역의 응답을 확인하고 있어요…','回答を確認中…','Checking recent answers…'):list.some(it=>compare(it)?.signals)?L('한 지역의 AI만 언급했어요. 카드 아래 숫자는 해당 이름이 나온 답변 수 / 유효한 AI 답변 수예요.','1地域でのみ言及。数字は言及数 / 有効回答数です。','Mentioned in one region. Fractions show AI mentions / valid answers.'):L('12월 세 지역 중 한 곳에서만 추천 상위 10위에 오른 항목이에요.','12月、1地域だけでトップ10に入った項目です。','In the December top 10 in exactly one of the three regions.'))+'</p>':'';
 $('#clear').hidden=!query;
 if(!list.length){$('#results').innerHTML=empty('lens',L('맞는 엽서가 없어요','見つかりませんでした','No matches'),L('다른 지역을 선택하거나 초콜릿, 영화, 소니로 검색해 보세요.','他の地域やキーワードを試してください。','Try a different region or search for chocolate, a film, or Sony.'),btn('reset',L('전체 보기','すべて見る','Show all')));return}
 $('#results').innerHTML=tip+`${query?`<p role="status" class="summary">${L('검색 결과 '+list.length+'개',list.length+' 件',list.length+' matches')}</p>`:''}${grid(list)}<div class="source-note">${L('GenRank.com AI 추천 순위 · 한국 2026.12.20 주간 · 일본 및 북미 2026.12 월간','GenRank.com AI推薦順位 · 韓国 2026.12.20 週 · 日本・北米 2026.12 月間','GenRank.com AI rankings · Korea, week of Dec 20, 2026 · Japan & North America, Dec 2026')}<br>${L('주제별 카드를 열면 더 많은 항목과 최신 AI 응답을 확인할 수 있어요.','カードを開いて、他の項目や直近のAIの回答を確認。','Open a card for more items and the latest AI mentions.')}</div>`;
}


const closeIcon=()=>`<button class="close" data-act="close" aria-label="${L('닫기','閉じる','Close')}">${ico('close',21)}</button>`;
function modal(html,cl=''){
 dlg.className=cl;dlg.innerHTML=closeIcon()+html;
 if(!dlg.open)dlg.showModal();document.body.classList.add('locked');dlg.scrollTop=0;
 dlg.querySelector('.close').focus({preventScroll:true});
}
function closeDlg(){
 const wasMail=base()==="/mail"||location.pathname==="/mail";
 if(dlg.open)dlg.close();dlg.innerHTML='';
 document.body.classList.remove('locked');
 if(location.pathname.startsWith('/discover/'))history.replaceState({},'',base());
 if(location.pathname.startsWith('/p/')){history.replaceState({},'','/');render()}
 document.title=homeTitle();shown=null;draft=null;if(wasMail&&location.pathname==="/mail")mailbox();
}
const base=()=>history.state?.base||'/';
function openItem(id,route=true){
 const it=lookup(id);if(!it)return;
 if(route){const p=location.pathname;let origin=p.startsWith('/discover/')?base():p.startsWith('/p/')?'/':p;history[p.startsWith('/discover/')?'replaceState':'pushState']({base:origin},'','/discover/'+id)}
 shown=it;document.title=itemName(it)+' · '+homeTitle();
 const on=saved.includes(it.id);
 modal(`<div class="detailpic"><img src="/topic-${it.t}.webp" alt=""><span>${T(question[it.t])}</span></div>
 <div class="pad"><div class="detailtitle"><h2 id="dtitle">${itemName(it)}</h2>${saveIcon(it)}</div>
 <div class="choices">${items.filter(x=>x.t===it.t).map(x=>`<button data-open="${x.id}" aria-pressed="${x.id===id}">${itemName(x)}</button>`).join('')}</div>
 <section id="evidence">${evidence(it)}</section>
 <div class="actions">${btn('write',ico('mail')+L('문화 엽서 쓰기','絵はがきを書く','Write a postcard'),'primary grow',id)}
 ${btn('about',ico('info',20),'smallbtn',id).replace('class=',`aria-label="${L('데이터 기준','データについて','About the data')}" class=`)}</div></div>`,'detail');
}
function metric(it,r){
 let data=live?.[r]?.data?.[it.t];return data&&data.byId[it.id]!=null?data:null
}
function evidence(it){
 const data=it.r.map((v,i)=>metric(it,i));
 const active=data.filter(Boolean);
 const stale=live?.some(x=>x.stale);
 let first=bestOf(it),focus=active.length>=2;
 const highest=it.r.map((v,i)=>v===it.r[first]?country(i):'').filter(Boolean).join(' · ');
 const count=it.r.filter(Boolean).length;
 let story=count===1?L(highest+'에서만 10위 안에 들었어요.',highest+'だけでトップ10入り。','Only in the top 10 in '+highest+'.'):L(highest+'에서 가장 높아요.',highest+'で最も上位です。','Best rank in '+highest+'.');
 if(it.r.includes(null)&&count===1)story=L('비교 가능한 두 지역 중 '+highest+'에서만 10위권이에요.', '比較できる2地域のうち'+highest+'だけでトップ10入り。','Only in the '+highest+' top 10 among the two available regions.');
 if(count===it.r.length&&it.r.every(n=>n===1))story=L('세 지역 모두 1위에 올랐어요!','3地域ですべて1位！','Number one in all three regions!');
 if(focus){
  let mx=Math.max(...active.map(d=>d.byId[it.id]/d.n));
  const winning=data.flatMap((d,r)=>d&&d.byId[it.id]/d.n===mx?[r]:[]);
  if(mx>0){
   const ws=winning.map(x=>country(x)).join(' · ');
   story=winning.length===active.length?L('비교 지역에서 언급 비율이 같아요.','比較地域で言及率が同じです。','Mention rates are tied.'):L(ws+' AI 답변에서 더 자주 나왔어요.',ws+'のAI回答で多く登場。','Mentioned most often in '+ws+'.');
  }else story=L('최근 응답에서는 이 이름을 못 찾았어요.','直近の回答に該当なし。','No name match in recent responses.');
 }
 return `<h3 class="insight">${story}</h3><div class="statline caption"><span>${L('지역별 출처','出典','Source')}</span><span>${L('12월 추천 순위','12月の順位','Dec. ranking')}</span><span>${L('최근 AI 언급','直近のAI言及','AI mentions')}</span></div>
 ${it.r.map((v,i)=>`<div class="statline">${v==null?`<span>${flag(i)}${country(i)}</span>`:`<a href="${sourceURL(it.t,i)}" target="_blank" rel="noopener">${flag(i)}${country(i)}</a>`}
 <b>${rank(v)}</b>${data[i]?`<span>${data[i].byId[it.id]} / ${data[i].n} <small>${i?new Date(Date.parse(data[i].date)+5*86400000).toISOString().slice(0,7):data[i].date}</small></span>`:`<span>${(network==='wait'||network==='slow')&&v!==null?'…':'—'}</span>`}</div>`).join('')}
 <p class="meta">${credit()} · ${L('한국 2026.12.20 주간, 일본·북미 2026.12 월간. 실제 인지도와 다를 수 있어요.','韓国 2026.12.20 週、日本・北米 2026.12 月間。実際の知名度とは異なる場合があります。','Korea, week of Dec 20, 2026. Japan and North America, Dec 2026. These rankings do not measure public awareness.')}</p>
 ${network==='wait'||network==='slow'?`<p class="meta">${network==='slow'?L('응답이 늦어지고 있어요. 먼저 12월 순위를 확인하세요.','応答を待っています。','Still waiting for recent results.'):L('최근 응답 확인 중…','最新データを確認中…','Checking latest answers…')}</p>`:network==='error'||stale||active.length<it.r.filter(x=>x!==null).length?`<p class="meta">${L('일부 최신 응답을 확인할 수 없어 저장된 자료를 표시해요.','一部更新できないため保存データを表示中。','Some updates are unavailable. Showing saved data.')} ${btn('retry',L('다시 시도','再試行','Retry'),'link')}</p>`:''}`;
}
let checking=false;
async function loadLive(){
 if(checking)return;
 checking=true;
 const refresh=()=>{
  if($('#evidence')&&shown)$('#evidence').innerHTML=evidence(shown);
  if($('#results')){if(unique)results();else updateEdition()}
 };
 network='wait';refresh();
 const timer=setTimeout(()=>{network='slow';refresh()},1800);
 try{
  const answer=await request('/api/edition');
  if(!Array.isArray(answer.regions)||answer.regions.length!==3)throw Error('Invalid edition');
  live=answer.regions;
  network=live.some(q=>q?.data&&Object.keys(q.data).length)?'ok':'empty'
 }catch{network='error';live=null}
 finally{clearTimeout(timer);checking=false;refresh()}
}
function about(){
 let text=L([
 '카드의 지역은 추천이 나온 곳이에요. 브랜드의 원산지나 실제 주민의 인지도를 뜻하지 않아요.',
 '한국은 2026년 12월 20일 주간판, 일본과 북미는 2026년 12월판의 GenRank.com 질문별 상위 10개를 대조했어요. 같은 이름의 다른 표기를 연결하고, 제품과 브랜드는 구분했어요. 10위 밖은 해당 이름이 상위 10개에 없다는 뜻이에요. 자료 없음은 비교할 질문이 없는 경우예요.',
 '최근 AI 언급은 GenRank.com API에서 가장 최근에 성공한 답변 중 이 항목의 이름을 찾은 비율이에요. 이름이 다르면 놓칠 수 있고, 지역마다 AI 구성과 측정 기간이 달라요. 지역 이름을 누르면 원문으로 이동해요.',
 '여권과 우편함 목록은 이 브라우저에만 남아요. 엽서와 답장은 링크를 가진 누구나 30일 동안 볼 수 있어요. 답장은 한 번만 가능해요. 이름과 연락처 등 개인정보는 적지 마세요.'
 ],[
 '地域はAIの回答を収集した場所です。原産国や実際の知名度ではありません。',
 'GenRank.comの韓国版（2026年12月20日週）と日本・北米版（2026年12月）の質問別トップ10を比較。表記ゆれをまとめ、製品とブランドを区別しています。圏外は上位10件にない項目、データなしは対応する質問がない項目です。',
 '直近のAI言及はAPIの有効な回答のうち名前が登場した割合です。表記による漏れがあります。地域によりAIと計測期間が異なります。地域名から出典を確認できます。',
 'パスポートとポストの一覧はこのブラウザに保存されます。リンクを持つ人は30日間閲覧でき、返信は1回のみです。個人情報は記入しないでください。'
 ],[
 'Regions show where AI recommendations were measured. They do not indicate origin or real-world popularity.',
 'We compared the top 10 per question on GenRank.com for Korea (week of Dec 20, 2026) and Japan and North America (Dec 2026). Names in different scripts are linked. Products and brands stay separate. “Not top 10” means the name was not in the first ten results. “No data” means there was no matching question.',
 'AI mentions count valid responses in the latest API measurement that included the name. Spelling variants may be missed. Models and periods vary by region. Select a region name for the original results.',
 'Your passport and mail index stay in this browser. Everyone with the link can see the card and reply for 30 days. Only one reply is allowed. Do not share personal details.'
 ]);
 modal(`<div class="pad"><h2 id="dtitle">${L('데이터와 이용 안내','データと使い方','How it works')}</h2>${text.map(p=>`<p>${p}</p>`).join('')}<a href="https://www.genrank.com/data/api" class="link" target="_blank" rel="noopener">GenRank.com API</a><div class="actions">${btn(shown?'back':'close',L('확인','閉じる','Done'),'primary grow')}</div></div>`)
}
function passport(){
 const arr=saved.map(lookup).filter(Boolean);
 main.innerHTML=`<section class="insidehero"><div><h1>${L('내 여권','パスポート','My passport')}</h1><p>${L('이 기기에 모은 문화 도장 '+arr.length+'개','この端末に保存したスタンプ '+arr.length+'個',arr.length+' cultural stamp'+(arr.length===1?'':'s')+' saved on this device')}</p></div><div class="sealset">${[0,1,2].map(i=>`<span class="seal s${i} ${arr.some(it=>bestOf(it)===i)?'stamped':''}"><small>WORLD POST</small><b>${['KOREA','JAPAN','N. AMERICA'][i]}</b>${ico('plane',19)}</span>`).join('')}</div></section>${arr.length?grid(arr):empty('pass',L('첫 도장을 모아보세요','最初のスタンプを集めよう','Collect your first stamp'),L('카드의 책갈피를 누르면 가장 높은 순위를 기록한 지역의 도장이 찍혀요.','カードを保存すると、最上位の地域のスタンプが押されます。','Bookmark a card to collect its highest-ranked region’s stamp.'),btn('home',L('문화 탐색하기','探しに行く','Explore'),'primary'))}`;
}
function save(id){
 const it=lookup(id),on=saved.includes(id);
 saved=on?saved.filter(x=>x!==id):[id,...saved];storage.set('saved',saved);
 if(location.pathname==='/passport'||base()==='/passport')passport();
 document.querySelectorAll('button[data-act="save"]').forEach(e=>{if(e.dataset.id===id)e.outerHTML=saveIcon(it)});
 notice(on?L('여권에서 뺐어요.','保存を解除しました。','Removed from passport.'):L('내 여권에 저장했어요!','パスポートに保存しました。','Saved to passport.'));
}


async function request(path,body,method=body?'POST':'GET'){
 const r=await fetch(path,{method,cache:path==='/api/edition'?'no-store':'default',body:body&&JSON.stringify(body),headers:body?{'Content-Type':'application/json'}:{},signal:AbortSignal.timeout(12000)});
 if(!r.ok){let e=Error('Post');e.code=r.status;throw e}
 return r.json()
}
const noteHint=()=>L('짧은 메시지 (선택)','メッセージ（任意）','Short message (optional)');
const protect=()=>L('링크를 가진 사람은 30일간 엽서와 답장을 볼 수 있어요. 개인정보는 적지 마세요.','リンクを持つ人は30日間閲覧できます。個人情報は書かないでください。','Anyone with the link can read the card and reply for 30 days. Leave out personal information.');
const errorMsg=()=>L('연결하지 못했어요. 다시 시도해 주세요.','通信できません。再試行してください。','Connection failed. Please try again.');
const sendText=()=>L('엽서 링크 만들기','リンクを作成','Create a link');
const dateFmt=n=>new Date(n).toLocaleDateString(['ko-KR','ja-JP','en-US'][lang]);
const route=(b,l=lang)=>`<span class="route">${flag(b.from)}${country(b.from,l)}${ico('plane',18)}${flag(b.to)}${country(b.to,l)}</span>`;
function sentence(b,l){
 const it=lookup(b.item),name=it.n[l],from=country(b.from,l),to=country(b.to,l),ri=it.r[b.from],q=question[it.t][l];
 return [`${from}에서 온 엽서예요. ${q} 주제에서 ‘${name}’${ri?'의 AI 추천 순위는 '+rank(ri,0)+'예요.':'에 대해 이야기하고 싶어요.'} ${to}에서도 유명해요?`,
 `${from}からの絵はがきです。「${q}」の${ri?'AIおすすめ'+rank(ri,1)+'は':''}「${name}」${ri?'です。':'を知っていますか？'}${to}でも有名ですか？`,
 `Greetings from ${from}! ${ri?name+' ranked '+rank(ri,2)+' in AI picks for “'+q+'” here.':'Have you heard of '+name+'?'} Is it famous in ${to}, too?`][l]
}
function artPost(b,l=lang){
 const it=lookup(b.item);
 return `<div class="post"><div class="postart"><img src="/topic-${it.t}.webp" alt=""><strong>${it.n[l]}</strong></div>
 <div class="paper">${route(b,l)}<p lang="${languages[l]}">${h(sentence(b,l))}</p>${b.note?`<blockquote>${h(b.note)}</blockquote>`:''}<small>${credit(it.r[b.from]===null?undefined:sourceURL(it.t,b.from))} · ${b.from===0?'2026.12.20':'2026.12'} &nbsp; / &nbsp; WORLD POST</small></div></div>`
}
function write(id){
 const it=lookup(id);shown=it;
 let from=(unique&&compare(it)?.signals)?compare(it).r:region>=0&&it.r[region]?region:bestOf(it),to=(from+1)%3;
 draft={from,to,item:id,lang:to,note:''};
 composer()
}
const messageBox=(msg='')=>`<textarea maxlength="160" id="msg" rows="2" placeholder="${noteHint()}" aria-label="${noteHint()}">${h(msg)}</textarea>`;
function composer(){const b=draft;
 modal(`<div class="pad"><h2 id="dtitle">${L('문화 엽서 쓰기','絵はがきを書く','Write a postcard')}</h2>
 <div class="directions"><div><small>${L('보내는 지역','送り元','From')}</small>${regionSelect(b.from,'from')}</div>
 ${btn('swap',ico('shuffle',20),'swap').replace('class=',`aria-label="${L('지역 맞바꾸기','入れ替え','Swap regions')}" class=`)}
 <div><small>${L('받는 지역','送り先','To')}</small>${regionSelect(b.to,'to')}</div></div>
 <div class="langrow">${L('엽서 언어','はがきの言語','Card language')}<div class="choices">${language.map((v,i)=>`<button data-act="cardlang" data-id="${i}" aria-pressed="${i===b.lang}">${v}</button>`).join('')}</div></div>
 <div id="preview">${artPost(b,b.lang)}</div>
 ${messageBox(b.note)}<p class="meta">${protect()}</p>
 <div class="actions">${btn('back',L('이전','戻る','Back'))}${btn('create',ico('send')+sendText(),'primary grow')}</div><div role="alert" class="error"></div></div>`,'composer')
}
const address=id=>location.origin+'/p/'+id;
const copyBox=id=>`<div class="copybox"><input readonly value="${address(id)}" aria-label="URL">${btn('copy',ico('copy',18)+L('복사','コピー','Copy'),'soft',id)}</div>`;
async function copy(id){
 try{await navigator.clipboard.writeText(address(id))}catch{
 const input=$('.copybox input');if(!input)return;input.select();
 if(!document.execCommand('copy')){$('.error').textContent=L('선택된 링크를 직접 복사해 주세요.','選択したリンクをコピーしてください。','Please copy the selected link.');return}
 }
 const button=dlg.querySelector('[data-act="copy"]');if(button)button.innerHTML=ico('check',18)+L('복사됨','完了','Copied');
}
async function createPost(b){
 const snapshot={...draft};
 b.disabled=true;
 try{
 const record=await request('/api/post',snapshot);
 letters=[{...record,item:snapshot.item},...letters];storage.set('letters',letters);station='sent';
 if(!b.isConnected||!dlg.open)return;
 modal(`<div class="pad"><h2 id="dtitle">${L('엽서가 준비됐어요','絵はがきができました','Your postcard is ready')}</h2>
 ${artPost(snapshot,snapshot.lang)}
 <p>${L('이 링크를 친구에게 보내세요. 답장이 오면 우편함에서 확인할 수 있어요.','リンクを友達に送りましょう。返信はポストで確認できます。','Send this link to a friend. Their reply will appear in your mailbox.')}</p>
 ${copyBox(record.id)}<div class="error"></div>
 <div class="actions">${btn('preview',L('받는 화면 보기','プレビュー','Preview'), 'soft',record.id)}${btn('outbox',L('우편함 열기','ポストを開く','Mailbox'),'primary grow')}</div></div>`)
 }catch{if(b.isConnected){dlg.querySelector('.error').textContent=errorMsg();b.disabled=false}}
}
const reacts=()=>L(['잘 알아!','이름만 들어봤어','처음 들어봐!'],['よく知ってる！','名前だけ知ってる','初めて聞いた！'],['I know it!','Heard of it','New to me!']);
const track=it=>it?`<button data-open="${it.id}" class="gift"><img src="/topic-${it.t}.webp" alt=""><span>${T(question[it.t])}<strong>${itemName(it)}</strong></span></button>`:'';
function responseHtml(a){return `<div class="answered"><b>${ico('mail',18)} ${reacts()[a.reaction]}</b>${a.note?`<blockquote>${h(a.note)}</blockquote>`:''}${track(lookup(a.gift))}<small>${dateFmt(a.created)}</small></div>`}
function replyForm(post){
 const opts=items.filter(it=>it.id!==post.item&&it.r[post.to]).sort((a,b)=>a.r[post.to]-b.r[post.to]);
 return `<form id="reply" data-id="${post.id}"><h3>${L('이거 알고 있었어요?','知っていましたか？','Did you know it?')}</h3>
 <div class="replypick">${reacts().map((x,i)=>`<label><input type="radio" name="react" value="${i}" required>${x}</label>`).join('')}</div>
 <label class="giftlabel">${L('내 지역의 추천도 함께 보내기','こちらのおすすめを添える','Send a pick back')}<select id="gift"><option value="">${L('선택 안 함','なし','Skip')}</option>${opts.map(it=>`<option value="${it.id}">${itemName(it)} · ${rank(it.r[post.to])}</option>`).join('')}</select></label>
 ${messageBox()}<p class="meta">${protect()}</p><button class="primary wide" type="submit">${ico('send')} ${L('한 번만 답장 보내기','返信する（1回のみ）','Send one reply')}</button></form>`;
}
async function answer(form){
 const b=form.querySelector('button');b.disabled=true;
 const val={reaction:Number(new FormData(form).get('react')),note:$('#msg').value,gift:$('#gift').value||null},id=form.dataset.id;
 if(form.dataset.preview==='true'){
  form.outerHTML='<p>'+L('답장 미리보기 · 전송되지 않았어요.','プレビュー・未送信','Preview only · not sent')+'</p>'+responseHtml({...val,created:Date.now()});dlg.scrollTop=dlg.scrollHeight;return;
 }
 try{
 const reply=await request('/api/post/'+id+'/reply',val);
 incoming=[{id,created:Date.now()},...incoming.filter(x=>x.id!==id)];storage.set('incoming',incoming);
 if(b.isConnected){form.outerHTML=`<h3>${L('답장을 보냈어요!','返信しました！','Reply sent!')}</h3>${responseHtml(reply)}${btn('home',L('다른 문화 탐색하기','もっと探す','Explore more'),'primary wide')}`;dlg.scrollTop=dlg.scrollHeight}
 }catch(e){if(b.isConnected){if(e.code===409){await viewMail(id);return}dlg.querySelector('.error').textContent=errorMsg();b.disabled=false}}
}
async function viewMail(id,preview=false,initial=false){
 const marker=++rev;modal(`<div class="pad"><h2 id="dtitle">${L('엽서를 여는 중…','読み込み中…','Opening card…')}</h2></div>`);
 let p;
 try{p={...await request('/api/post/'+id),id}}catch(e){if(marker!==rev||!dlg.open)return;
 modal(`<div class="pad"><h2 id="dtitle">${e.code===404?L('만료되거나 삭제된 엽서예요.','有効期限切れです。','This card has expired or was removed.'):errorMsg()}</h2>${btn('close',L('닫기','閉じる','Close'))}</div>`);return}
 if(marker!==rev||!dlg.open)return;
 const mine=letters.find(x=>x.id===id),owner=mine&&!preview;
 if(initial&&!mine&&storage.get('lang',null)==null){lang=p.lang;render()}
 if(mine&&p.reply){mine.unread=false;mine.read=true;storage.set('letters',letters);header()}
 if(!mine&&!incoming.some(m=>m.id===id)){incoming.unshift({id,created:p.created});storage.set('incoming',incoming)}
 modal(`<div class="pad"><h2 id="dtitle">${owner?L('보낸 엽서','送ったはがき','Sent card'):preview?L('받는 화면 미리보기','プレビュー','Recipient preview'):L('엽서가 도착했어요','絵はがきが届きました','You got a postcard')}</h2>
 ${artPost(p,owner||preview?p.lang:lang)}
 ${p.reply?responseHtml(p.reply):owner?`<p>${L('아직 답장을 기다리고 있어요.','返信を待っています。','Waiting for a reply.')}</p>`:replyForm(p)}
 ${owner?copyBox(id)+`<div class="actions">${btn('delete',ico('trash',17)+L('링크 폐기','削除','Delete link'),'danger',id)}${btn('preview',L('받는 화면 보기','プレビュー','Preview'),'soft',id)}</div>`:''}
 ${preview?`<p class="meta">${L('미리보기에서는 답장이 전송되지 않아요.','プレビューでは送信されません。','Replies are disabled in preview.')}</p>`+btn('showmail',L('내 엽서로 돌아가기','戻る','Back to my card'),'soft',id):''}
 <div class="error" role="alert"></div></div>`,'composer');
 if(preview&&$('#reply')){const f=$('#reply');f.querySelector('button').textContent=L('답장 미리보기','返信をプレビュー','Preview reply');f.dataset.preview='true'}
}
function confirmDelete(id){
 modal(`<div class="pad"><h2 id="dtitle">${L('엽서를 폐기할까요?','削除しますか？','Remove this postcard?')}</h2><p>${L('링크가 닫히고 답장도 삭제돼요. 되돌릴 수 없어요.','リンクと返信も削除されます。元に戻せません。','The link and reply will be permanently removed.')}</p><div class="actions">${btn('showmail',L('취소','キャンセル','Cancel'),'soft',id)}${btn('discard',L('폐기하기','削除する','Remove'),'primary grow',id)}</div><div class="error"></div></div>`)
}
async function discard(id){
 const owner=letters.find(x=>x.id===id)?.owner;if(!owner)return;
 try{await request('/api/post/'+id,{owner},'DELETE')}catch(e){if(e.code!==404){dlg.querySelector('.error').textContent=errorMsg();return}}
 letters=letters.filter(x=>x.id!==id);storage.set('letters',letters);go('/mail')
}
async function mailList(force=false){
 const holder=$('#list');if(!holder||mailBusy&&!force)return;
 const sel=station,local=sel==='sent'?letters:incoming;
 if(!local.length){holder.innerHTML=empty('mail',sel==='sent'?L('아직 보낸 엽서가 없어요','送ったはがきはありません','No sent postcards yet'):L('받은 엽서가 없어요','届いたはがきはありません','No incoming mail yet'),L('엽서와 답장은 30일 동안 열어볼 수 있어요.','はがきと返信は30日間表示できます。','Cards and replies are available for 30 days.'),btn('home',L('문화 탐색하기','探しに行く','Explore'),'primary'));return}
 mailBusy=true;
 const rows=await Promise.all(local.map(async m=>{try{const p=await request('/api/post/'+m.id);
 if(sel==='sent'&&p.reply&&!m.read)m.unread=true;
 return `<button class="mailrow" data-act="showmail" data-id="${m.id}"><img src="/topic-${lookup(p.item).t}.webp" alt=""><div>${route(p)}<h3>${itemName(lookup(p.item))}</h3><small>${dateFmt(p.created)}</small></div><div class="state">${p.reply?(m.unread?'● ':'')+reacts()[p.reply.reaction]:sel==='sent'?L('답장 대기','返信待ち','Pending'):L('답장 쓰기','返信する','Reply')}</div></button>`
 }catch(e){return `<div class="mailrow">${e.code===404?L('만료된 엽서','期限切れ','Expired'):errorMsg()} · ${dateFmt(m.created)} ${btn('forget',L('목록에서 지우기','一覧から外す','Hide'),'link',m.id)}</div>`}}));
 mailBusy=false;
 if(!holder.isConnected||sel!==station)return;
 storage.set('letters',letters);header();holder.innerHTML=rows.join('')
}
function mailbox(){
 main.innerHTML=`<section class="insidehero"><div><h1>${L('우편함','ポスト','Mailbox')}</h1><p>${L('이 브라우저에서 주고받은 엽서를 30일간 볼 수 있어요.','このブラウザで送受信したはがきを30日間表示できます。','Cards from this browser are available for 30 days.')}</p></div>${btn('reload',ico('refresh',18)+L('새로고침','更新','Refresh'))}</section><div class="choices tabs">${['sent','received'].map((k,i)=>`<button data-act="station" data-id="${k}" aria-pressed="${k===station}">${i?L('받은 엽서','受信','Received'):L('보낸 엽서','送信','Sent')} (${i?incoming.length:letters.length})</button>`).join('')}</div><div id="list">${L('불러오는 중…','読み込み中…','Loading…')}</div>`;mailList(true)
}


function render(){
 header();document.title=homeTitle();
 if(location.pathname==='/passport'||base()==='/passport')passport();else if(location.pathname==='/mail'||base()==='/mail')mailbox();else explore();
}
function go(url){rev++;if(dlg.open)closeDlg();if(location.pathname!==url)history.pushState({},'',url);
 if(url==='/'){unique=false;tab=0;query='';region=-1}render();scrollTo(0,0)}
function routeNow(){if(dlg.open)dlg.close();dlg.innerHTML='';document.body.classList.remove('locked');shown=null;draft=null;rev++;render();
 const [_,view,id]=location.pathname.split('/');if(view==='discover')openItem(id,false);if(view==='p')viewMail(id,false,true)
}
function reset(){unique=false;query='';tab=0;region=-1;explore()}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act],[data-go],[data-open]');
 if(!el){if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDlg()}return}
 if((e.ctrlKey||e.metaKey)&&el.tagName==='A')return;
 e.preventDefault();
 const {go:url,act,open,id}=el.dataset;
 if(url)return go(url);
 if(open)return openItem(open);
 switch(act){
 case 'save':save(id);break;
 case 'filter':tab=Number(id);document.querySelectorAll('.cat').forEach((b,i)=>b.setAttribute('aria-pressed',tab===i));results();break;
 case 'clear':query='';$('#q').value='';results();$('#q').focus();break;
 case 'home':go('/');break;
 case 'close':closeDlg();break;
 case 'reset':reset();break;
 case 'back':openItem(shown.id,false);break;
 case 'about':about();break;
 case 'retry':loadLive();break;
 case 'exchange':{
  const [item,from,to]=id.split('/');
  shown=lookup(item);
  if(!shown)return;
  draft={item,from:+from,to:+to,lang:+to,note:''};
  composer();break
 }
 case 'write':write(id);break;
 case 'swap':[draft.from,draft.to]=[draft.to,draft.from];draft.lang=draft.to;composer();break;
 case 'cardlang':draft.lang=Number(id);composer();break;
 case 'create':createPost(el);break;
 case 'copy':copy(id);break;
 case 'preview':viewMail(id,true);break;
 case 'showmail':viewMail(id);break;
 case 'delete':confirmDelete(id);break;
 case 'discard':discard(id);break;
 case 'outbox':station='sent';go('/mail');break;
 case 'forget':if(station==='sent'){letters=letters.filter(m=>m.id!==id);storage.set('letters',letters)}else{incoming=incoming.filter(m=>m.id!==id);storage.set('incoming',incoming)}mailbox();break;
 case 'station':station=id;mailbox();break;
 case 'reload':mailbox();break;
 }
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;const v=Number(value);
 if(id==='unique'){unique=e.target.checked;results()}
 if(id==='lang'){lang=v;storage.set('lang',v);render()}
 if(id==='region'){region=v;$('#regionCtl').innerHTML=regionSelect(region,'region',true);results()}
 if(id==='to'||id==='from'){
 const other=id==='from'?'to':'from';if(draft[other]===v)draft[other]=draft[id];draft[id]=v;draft.lang=draft.to;composer()
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='q'){query=e.target.value;results()}
 if(e.target.id==='msg'&&$('#preview')){draft.note=e.target.value;$('#preview').innerHTML=artPost(draft,draft.lang)}
});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='search'){results();$('#results').scrollIntoView({block:'start',behavior:'smooth'})}else if(e.target.id==='reply'&&!e.target.querySelector('button').disabled)answer(e.target)});
dlg.addEventListener('cancel',e=>{e.preventDefault();closeDlg()});
window.addEventListener('popstate',routeNow);
setInterval(()=>{if(!document.hidden&&location.pathname==='/mail'&&!dlg.open)mailList()},20000);
routeNow();loadLive();
