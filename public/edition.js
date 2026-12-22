const topics=["chocolates-gifting","anime-newcomers","headphones-sound-quality","notebooks-planners","chocolate-candy-brands","vr-games-available","pens-everyday-writing","japanese-films-all-time","action-cameras-vlogging-sports"];
const items=[
{"id":"boram","t":0,"n":["김보람 초콜릿","キムボラムチョコレート","Kim Boram Chocolate"],"r":[6,0,0],"a":["김보람 초콜릿","キムボラムチョコレート","Kim Boram Chocolate","김보람초콜릿","kbrc"]},
{"id":"piaf","t":0,"n":["삐아프","ピアフ","PIAF"],"r":[4,0,0],"a":["삐아프","ピアフ","PIAF","삐아프초콜릿","ピアフチョコレート"]},
{"id":"royce","t":0,"n":["로이스","ロイズ","ROYCE’"],"r":[0,7,0],"a":["로이스","ロイズ","ROYCE’","ROYCE","로이즈"]},
{"id":"maison","t":0,"n":["라 메종 뒤 쇼콜라","ラ・メゾン・デュ・ショコラ","La Maison du Chocolat"],"r":[5,4,5],"a":["라 메종 뒤 쇼콜라","ラ・メゾン・デュ・ショコラ","La Maison du Chocolat","라메종뒤쇼콜라"]},
{"id":"compartes","t":0,"n":["컴파르테스","コンパーテス","Compartés"],"r":[0,0,2],"a":["컴파르테스","コンパーテス","Compartés","Compartes"]},
{"id":"spy","t":1,"n":["스파이 패밀리","SPY×FAMILY","Spy × Family"],"r":[1,null,4],"a":["스파이 패밀리","SPY×FAMILY","Spy × Family","스파이×가족","스파이패밀리","spyfamily"]},
{"id":"haikyu","t":1,"n":["하이큐!!","ハイキュー!!","Haikyu!!"],"r":[2,null,0],"a":["하이큐!!","ハイキュー!!","Haikyu!!","Haikyuu"]},
{"id":"deathnote","t":1,"n":["데스노트","デスノート","Death Note"],"r":[5,null,1],"a":["데스노트","デスノート","Death Note","데스노트 (애니메이션)"]},
{"id":"frieren","t":1,"n":["장송의 프리렌","葬送のフリーレン","Frieren"],"r":[9,null,6],"a":["장송의 프리렌","葬送のフリーレン","Frieren","Frieren: Beyond Journey’s End"]},
{"id":"bebop","t":1,"n":["카우보이 비밥","カウボーイビバップ","Cowboy Bebop"],"r":[0,null,5],"a":["카우보이 비밥","カウボーイビバップ","Cowboy Bebop"]},
{"id":"sony","t":2,"n":["소니 WH-1000XM6","ソニー WH-1000XM6","Sony WH-1000XM6"],"r":[2,1,3],"a":["소니 WH-1000XM6","ソニー WH-1000XM6","Sony WH-1000XM6","WH-1000XM6"]},
{"id":"sen","t":2,"n":["젠하이저 HD 800 S","ゼンハイザー HD 800 S","Sennheiser HD 800 S"],"r":[1,0,1],"a":["젠하이저 HD 800 S","ゼンハイザー HD 800 S","Sennheiser HD 800 S","HD800S"]},
{"id":"px","t":2,"n":["B&W Px7 S3","B&W Px7 S3","B&W Px7 S3"],"r":[7,2,8],"a":["B&W Px7 S3","Bowers & Wilkins Px7 S3","Px7 S3"]},
{"id":"mv","t":2,"n":["소니 MDR-MV1","ソニー MDR-MV1","Sony MDR-MV1"],"r":[0,3,0],"a":["소니 MDR-MV1","ソニー MDR-MV1","Sony MDR-MV1","SONY MDR-MV1","MDR-MV1"]},
{"id":"midori","t":3,"n":["미도리 MD 노트","ミドリ MDノート","Midori MD Notebook"],"r":[2,2,3],"a":["미도리 MD 노트","ミドリ MDノート","Midori MD Notebook"]},
{"id":"jibun","t":3,"n":["고쿠요 지분 테초","コクヨ ジブン手帳","Kokuyo Jibun Techo"],"r":[0,3,0],"a":["고쿠요 지분 테초","コクヨ ジブン手帳","Kokuyo Jibun Techo","지분테쵸"]},
{"id":"goodnotes","t":3,"n":["굿노트","Goodnotes","Goodnotes"],"r":[7,0,0],"a":["굿노트","Goodnotes","GoodNotes"]},
{"id":"moleskine","t":3,"n":["몰스킨 클래식","モレスキン クラシック","Moleskine Classic"],"r":[5,0,7],"a":["몰스킨 클래식","モレスキン クラシック","Moleskine Classic","Moleskine Classic Notebook","몰스킨클래식노트북"]},
{"id":"snickers","t":4,"n":["스니커즈","スニッカーズ","Snickers"],"r":[0,0,1],"a":["스니커즈","スニッカーズ","Snickers"]},
{"id":"lindt","t":4,"n":["린트","リンツ","Lindt"],"r":[1,2,2],"a":["린트","リンツ","Lindt"]},
{"id":"godiva","t":4,"n":["고디바","ゴディバ","Godiva"],"r":[2,1,0],"a":["고디바","ゴディバ","Godiva","GODIVA"]},
{"id":"haribo","t":4,"n":["하리보","ハリボー","Haribo"],"r":[4,0,6],"a":["하리보","ハリボー","Haribo"]},
{"id":"royce-candy","t":4,"n":["로이스","ロイズ","ROYCE’"],"r":[8,3,0],"a":["로이스","ロイズ","ROYCE’","ROYCE","로이즈"]},
{"id":"beat","t":5,"n":["비트 세이버","ビートセイバー","Beat Saber"],"r":[2,1,2],"a":["비트 세이버","ビートセイバー","Beat Saber"]},
{"id":"moss","t":5,"n":["모스","モス","Moss"],"r":[0,7,0],"a":["모스","モス","Moss"]},
{"id":"pistol","t":5,"n":["피스톨 휩","ピストルウィップ","Pistol Whip"],"r":[9,3,0],"a":["피스톨 휩","ピストルウィップ","Pistol Whip"]},
{"id":"walk","t":5,"n":["워크어바웃 미니 골프","ウォークアバウト・ミニゴルフ","Walkabout Mini Golf"],"r":[5,6,9],"a":["워크어바웃 미니 골프","ウォークアバウト・ミニゴルフ","Walkabout Mini Golf","워크아웃 미니 골프"]},
{"id":"superhot","t":5,"n":["슈퍼핫 VR","SUPERHOT VR","Superhot VR"],"r":[10,5,7],"a":["슈퍼핫 VR","SUPERHOT VR","Superhot VR"]},
{"id":"jet","t":6,"n":["제트스트림","ジェットストリーム","Jetstream"],"r":[1,1,1],"a":["제트스트림","ジェットストリーム","Jetstream","Uni-ball Jetstream","유니볼 제트스트림"]},
{"id":"bic","t":6,"n":["빅 크리스탈","ビック クリスタル","BIC Cristal"],"r":[8,0,9],"a":["빅 크리스탈","ビック クリスタル","BIC Cristal"]},
{"id":"pilot","t":6,"n":["파이롯트 G2","パイロット G2","Pilot G2"],"r":[0,0,3],"a":["파이롯트 G2","パイロット G2","Pilot G2"]},
{"id":"acro","t":6,"n":["아크로볼","アクロボール","Acroball"],"r":[0,5,0],"a":["아크로볼","アクロボール","Acroball","Pilot Acroball"]},
{"id":"tokyo","t":7,"n":["동경 이야기","東京物語","Tokyo Story"],"r":[1,2,2],"a":["동경 이야기","東京物語","Tokyo Story","도쿄 이야기"]},
{"id":"seven","t":7,"n":["7인의 사무라이","七人の侍","Seven Samurai"],"r":[2,1,1],"a":["7인의 사무라이","七人の侍","Seven Samurai"]},
{"id":"spirited","t":7,"n":["센과 치히로의 행방불명","千と千尋の神隠し","Spirited Away"],"r":[3,3,5],"a":["센과 치히로의 행방불명","千と千尋の神隠し","Spirited Away"]},
{"id":"ugetsu","t":7,"n":["우게츠 이야기","雨月物語","Ugetsu"],"r":[0,8,6],"a":["우게츠 이야기","雨月物語","Ugetsu"]},
{"id":"yourname","t":7,"n":["너의 이름은.","君の名は。","Your Name"],"r":[9,0,0],"a":["너의 이름은.","君の名は。","Your Name","너의 이름은. (2016년 애니메이션 영화)"]},
{"id":"osmo","t":8,"n":["DJI 오즈모 액션 6","DJI Osmo Action 6","DJI Osmo Action 6"],"r":[1,1,1],"a":["DJI 오즈모 액션 6","DJI Osmo Action 6"]},
{"id":"go","t":8,"n":["고프로 히어로 13 블랙","GoPro HERO13 Black","GoPro Hero 13 Black"],"r":[3,4,2],"a":["고프로 히어로 13 블랙","GoPro HERO13 Black","GoPro Hero 13 Black"]},
{"id":"insta","t":8,"n":["인스타360 X5","Insta360 X5","Insta360 X5"],"r":[8,0,5],"a":["인스타360 X5","Insta360 X5"]},
{"id":"insta6","t":8,"n":["인스타360 X6","Insta360 X6","Insta360 X6"],"r":[0,5,7],"a":["인스타360 X6","Insta360 X6"]},
{"id":"ace","t":8,"n":["인스타360 에이스 프로 2","Insta360 Ace Pro 2","Insta360 Ace Pro 2"],"r":[2,2,3],"a":["인스타360 에이스 프로 2","Insta360 Ace Pro 2","Ace Pro 2"]}
];
const languages=['ko','ja','en'], regions=['ko-kr','ja-jp','en-us'];
const slug=(t,r)=>topics[t]+["-ko","-ja",""][r], sourceURL=(t,r)=>"https://www.genrank.com/"+regions[r]+"/q/"+slug(t,r);
const lookup=id=>items.find(a=>a.id===id);
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
const bestOf=(it)=>it.r.indexOf(Math.min(...it.r.filter(Boolean)));
const question=[
['선물용 초콜릿','贈り物のチョコ','Chocolate gifts'],
['입문용 애니메이션','初めてのアニメ','Anime for beginners'],
['음질 좋은 헤드폰','高音質ヘッドホン','Sound quality'],
['노트와 다이어리','ノート・手帳','Notebooks & planners'],
['초콜릿과 캔디','チョコ・キャンディ','Chocolate & candy'],
['VR 게임','VRゲーム','VR games'],
['일상 필기용 펜','筆記用ペン','Everyday pens'],
['일본 명작 영화','日本の名作映画','Classic Japanese films'],
['브이로그용 액션캠','アクションカメラ','Action cameras']
];
const group=[1,2,3,4,1,5,4,2,3];
const featured=topics.map((_,t)=>items.find(a=>a.t===t));
