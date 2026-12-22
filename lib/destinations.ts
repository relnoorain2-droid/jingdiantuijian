// Published as separate articles. Only the matching article is sent to a reader.
type Link=[label:string,href:string]
export type Destination={
 slug:string
 guide:string
 name:string
 title:string
 summary:string
 photo:string
 date:string
 intro:string
 comparison:string
 choices:[label:string,advice:string][]
 sections:{heading:string,body:string[],links:Link[]}[]
 itinerary:string
}
export const destinations:Destination[]=[
 {
  slug:'kyoto',guide:'kyoto',name:'京都',date:'2026-12-22',photo:'kyoto12',
  title:'京都自由行攻略，住京都車站還是四條河原町？',
  summary:'清水寺、嵐山和伏見稻荷分散在京都三個方向。從京都車站與四條河原町分別怎麼搭車？比較兩區住宿、景點順序和保津川遊船的出發地，安排第一次京都自由行。',
  intro:'把飯店地圖放大一點。標著「四條」的地下鐵四條站、阪急京都河原町站，還有鴨川對岸的京阪祇園四條站，走出來是三個不同的地方。挑住宿時，把最早出門的那一天拿來試走一次，比看飯店離「市中心」多遠更有用。',
  comparison:'三個早晨，從哪裡出發？',
  choices:[
   ['清水寺、祇園','住河原町，過鴨川就到了祇園一側。想把上坡留給早晨，先去清水寺，再沿老街往北走回祇園。'],
   ['竹林、渡月橋','京都車站有 JR 嵯峨野線。從京都河原町出發，搭阪急在桂站轉車，先從渡月橋南側走起。'],
   ['伏見稻荷大社','京都車站出發查 JR「稻荷」，住鴨川邊則查京阪「伏見稻荷」。回程想逛祇園，搭京阪就順路。']
  ],
  sections:[
   {
    heading:'帶大行李、還要換城市，選京都車站',
    body:[
     '從東京搭新幹線來，隔兩天又要拉著行李離開，住車站旁的好處在頭尾兩天。先問旅館能否在入住前、退房後寄放行李，再看飯店在京都塔這側的烏丸口，還是新幹線這側的八條口。訂房頁寫的「步行五分鐘」，往往是從指定出口才開始算。',
     '去嵐山那天，從大廳走到嵯峨野線月台也要留時間。在嵯峨嵐山站下車，先往竹林方向走，再回到渡月橋看河景。若已約保津川遊船，早上要先去龜岡報到，等船抵達嵐山再逛竹林。'
    ],
    links:[['京都觀光指南的嵐山交通圖','https://kyoto.travel/tw/getting-around/comfortable-access-to-saga-arashiyama/'],['從龜岡搭保津川遊船','/guide/kyoto#tour-hozugawa-boat'],['嵐山竹林與天龍寺徒步導覽','/guide/kyoto#tour-arashiyama-walk']]
   },
   {
    heading:'晚上還想逛一會兒，住四條河原町',
    body:[
     '喜歡吃完飯再沿鴨川走一段，找四條大橋西側的住宿。早上可從清水寺走三年坂、二年坂，經高台寺一帶往八坂神社，傍晚穿過祇園回到河邊。午餐若訂在河原町，這段路就得提早折返，訂在東山會自在得多。',
     '伏見稻荷也能接在祇園前面。從祇園四條搭京阪，先確認列車有停伏見稻荷。想看千本鳥居，走到奧社奉拜所就能折回。打算繞山一圈，午餐便留在車站附近，不必趕著回市區。'
    ],
    links:[['京都觀光指南的伏見稻荷乘車說明','https://kyoto.travel/tw/getting-around/comfortable-access-to-fushimi-fushimi-inari-taisha-shrine/'],['對照京都住宿、交通與餐費','/guide/kyoto#tips']]
   },
   {
    heading:'只有兩整天，三個方向怎麼取捨？',
    body:[
     '想把嵐山走得仔細，就留給它一整天。另一天清早去伏見稻荷，搭京阪往北回到東山，把下午留給清水寺。同行有人不愛走坡道，就刪掉伏見稻荷的登山段，把祇園留到晚餐前。',
     '若抵達日還有半天，先把祇園和鴨川排進去。這樣走清水寺那天，在二年坂找到喜歡的茶屋，便能放心坐到下午。'
    ],
    links:[['從東京經河口湖接京都的七天路線','/guide/japan-7-days#day-4']]
   }
  ],
  itinerary:'京都四天三夜自由行'
 },
 {
  slug:'kawaguchiko',guide:'fuji',name:'河口湖',date:'2026-12-22',photo:'mount-fuji11',
  title:'河口湖自由行，富士山一日遊還是住一晚？',
  summary:'從東京出發看富士山，想去大石公園還是拍五重塔？比較河口湖一日遊和兩天一夜的交通、湖畔住宿與行李安排，附新宿高速巴士、周遊巴士和三島轉車資訊。',
  intro:'想拍湖面上的富士山倒影，又想拍紅色五重塔，先在地圖上找兩個站。湖邊的起點是河口湖站，往山上拍塔則從下吉田站走。兩張照片看起來都在富士山前，實際上得換交通工具，還得等雲散。',
  comparison:'把最想帶回來的那張照片排在前面',
  choices:[
   ['湖、花田與山頂','從河口湖站搭紅線周遊巴士去北岸大石公園。只留一天的話，沿湖活動最容易掌握回程。'],
   ['五重塔與街景','搭富士急行線到下吉田站，走上新倉山淺間公園。把爬坡、看景和下山的時間都算進去。'],
   ['清早的湖面','住一晚，找走得到湖邊的旅館。先確認房間朝向和湖岸步道位置，湖景房未必看得到富士山。']
  ],
  sections:[
   {
    heading:'東京出發一日遊，先訂回程再看周遊巴士',
    body:[
     '從新宿搭高速巴士到河口湖站，下車後先認清晚上回東京的乘車處，再換紅線往大石公園。回程從時刻表選兩班能趕上高速巴士的車，照較早那班離開湖邊。遇上排隊或塞車，還有一班可以調整。',
     '在大石公園往湖邊走，天氣好時能隔著湖面看山。若雲只遮住山尖，可以先沿花街道散步，回頭再看一次。整座山都在雲裡時，留在北岸喝杯咖啡，或在回程途中挑間美術館，少一次跨區趕車。'
    ],
    links:[['富士急巴士的紅線站牌與時刻表','https://bus.fujikyu.co.jp/fujitour/kawaguchiko/'],['新宿到河口湖的高速巴士','/guide/fuji#tour-kawaguchiko-bus'],['河口湖回東京八重洲的巴士','/guide/fuji#tour-kawaguchiko-return'],['比較從東京出發的富士山一日遊','/guide/fuji#tour-fuji-day-trip']]
   },
   {
    heading:'住一晚，行李放車站還是帶去湖邊？',
    body:[
     '隔天打算去下吉田拍塔，選河口湖站附近的住宿，退房後先寄放行李，輕裝搭電車。新倉山淺間公園往忠靈塔的階梯有 398 階，帶長輩或小孩同行，別只用「車站到公園入口」的步行時間來估。',
     '若重點是早起看湖，住北岸比較合適。把旅館接駁的最早回站時間、早餐和退房時間寫在一起。如果早餐結束才有第一班接駁，清晨就在住處附近看山，把下吉田排到前一天下午。'
    ],
    links:[['富士吉田市的新倉山淺間公園步行資訊','https://www.city.fujiyoshida.yamanashi.jp/page/13101.html'],['看河口湖住宿和兩天的交通預算','/guide/fuji#tips']]
   },
   {
    heading:'河口湖到京都，要先回東京嗎？',
    body:[
     '可以從河口湖站搭特急巴士到三島站，再轉東海道新幹線往京都。查票時先看巴士抵達三島的時間，挑一班來得及走進車站、領票和找月台的列車，再記下下一班能到京都的車。',
     '打算退房當天去拍五重塔，別忘了行李還在河口湖。先從巴士發車時間往回扣掉取件和候車時間，才知道能在山上留多久。'
    ],
    links:[['三島與河口湖之間的特急巴士班次','https://www.fujikyucitybus.com/highwaybus/kawaguchiko.html'],['試算在三島轉新幹線還剩幾分鐘','/guide/japan-7-days#mishima']]
   }
  ],
  itinerary:'河口湖兩天一夜'
 },
 {
  slug:'paris',guide:'paris',name:'巴黎',date:'2026-12-22',photo:'paris9',
  title:'巴黎自由行，羅浮宮、奧賽和鐵塔怎麼排？',
  summary:'巴黎三天碰上週一或週二，哪座博物館開門？按抵達日安排羅浮宮、奧賽美術館與艾菲爾鐵塔，對照塞納河遊船碼頭和左右岸住宿，少走幾趟回頭路。',
  intro:'如果週日晚上抵達巴黎，週一早上可以去羅浮宮，週二換到對岸的奧賽。若晚一天到，同一份清單就得倒過來走。訂票前先把日曆翻到在巴黎的那一週，圈出有完整半天可以看展的日子。',
  comparison:'巴黎景點先看休館日',
  choices:[
   ['週一','奧賽美術館例行休館。先逛羅浮宮，出來後往卡魯塞爾凱旋門走，接杜樂麗花園。'],
   ['週二','羅浮宮例行休館。把上午留給奧賽，下午沿左岸散步，或過橋到對岸的花園。'],
   ['週三至週日','兩館通常都開。先訂最想看的展覽，另一天再看第二館。遇到國定假日、特展或臨時調整，請查各館當日公告。']
  ],
  sections:[
   {
    heading:'只有半天，羅浮宮和奧賽選哪間？',
    body:[
     '為了《蒙娜麗莎》或勝利女神而來，選羅浮宮。先在館方平面圖標出最想看的兩三件作品，確認當天展廳有開，再看同一翼還能順道看什麼。逛到累了，從花園一側離開，散步到噴泉邊找張椅子。',
     '如果心裡想的是莫內筆下的光線，選奧賽。舊車站大廳本身就值得多看兩眼。週四通常有夜間開放，白天想去別處的人可以把這一館留到傍晚。入口整修期間，請依官網當日指示排隊。'
    ],
    links:[['從羅浮宮步行到杜樂麗花園','/guide/paris#day-1'],['羅浮宮含入場票的導覽','/guide/paris#tour-louvre'],['奧賽美術館開放時間與入口公告','https://www.musee-orsay.fr/en/visit'],['看奧賽入場票與左岸散步路線','/guide/paris#tour-orsay']]
   },
   {
    heading:'看鐵塔、上鐵塔，留的時間不一樣',
    body:[
     '只想把整座鐵塔拍進畫面，可以先到夏佑宮前的特羅卡德羅廣場（Trocadéro），沿花園下坡走向塞納河，過耶拿橋到塔下。想上塔看巴黎屋頂，先決定要到二樓還是頂樓，再看票面寫的樓層、時段和上樓方式。',
     '接著要搭遊船，找的是船公司的登船口。以 Bateaux Parisiens 的鐵塔碼頭為例，導航要輸入 Port de la Bourdonnais，抵達河邊再對照票上的碼頭編號。其他公司的船可能在別座橋旁。若船票指定班次，別把下塔、過馬路和報到都擠在同一刻鐘。'
    ],
    links:[['艾菲爾鐵塔到碼頭的步行路線','/guide/paris#day-3'],['鐵塔二樓與登頂票的差別','/guide/paris#tour-eiffel-tower'],['船公司公布的碼頭位置','https://www.bateauxparisiens.com/index.cfm/page/LID/2/RID/4056/'],['看鐵塔旁出發的塞納河遊船','/guide/paris#tour-seine-cruise']]
   },
   {
    heading:'第一次住巴黎，先選晚餐後想散步的那一岸',
    body:[
     '早上想步行到羅浮宮，可以從右岸的王宮花園一帶找房。更喜歡傍晚逛書店、在小街上找晚餐，就看看左岸聖日耳曼。把同一晚的兩家飯店放在地圖上，分別查從最後一個景點回去要換幾次車。',
     '最後一天若只剩上午，優先留給住處附近的咖啡館和河岸。大件行李先放旅館，預留回去領取的時間，少一次趕著從展廳找出口的狼狽。'
    ],
    links:[['比較巴黎住宿位置與三日花費','/guide/paris#tips']]
   }
  ],
  itinerary:'巴黎三日自由行'
 },
 {
  slug:'swiss-alps',guide:'swiss-alps',name:'瑞士',date:'2026-12-22',photo:'lauterbrunnen13',
  title:'瑞士自由行，少女峰地區住宿與上山車站怎麼選？',
  summary:'瑞士自由行從琉森搭火車進少女峰地區，比較因特拉肯、格林德瓦和勞特布龍嫩住宿。查清少女峰與費爾斯特的不同上山站，遇到山頂起霧也能改走瀑布山谷。',
  intro:'在車票上看到 Grindelwald，先別急著下車。往少女峰搭艾格快線，要找的是 Grindelwald Terminal。要搭費爾斯特纜車，則繼續到村裡的 Grindelwald 站。這一站的差別，也值得在訂旅館前想清楚。',
  comparison:'把住處放在哪一段鐵路上？',
  choices:[
   ['因特拉肯東站','Interlaken Ost。從琉森帶著行李過來，還想分兩天去不同山谷，住這裡方便。訂房時看清楚離東站還是西站較近。'],
   ['格林德瓦','Grindelwald。早上想步行去搭費爾斯特纜車，住村裡。以艾格快線為主，就另外查住處到 Terminal 的路。'],
   ['勞特布龍嫩','Lauterbrunnen。喜歡一早走到瀑布旁、晚上留在山谷吃飯，選村內。隔天跨到格林德瓦，要把接車時間一起算入。']
  ],
  sections:[
   {
    heading:'從琉森過來，第一晚需要搬進山谷嗎？',
    body:[
     '搭琉森往因特拉肯的景觀列車，先查 Luzern 到 Interlaken Ost。在東站下車後，若只剩下午，寄放行李去湖邊散步，隔天一早再進山。想連住兩晚拍山谷晨光，就把抵達日當成移動日，一次把行李帶到村裡。',
     '比房價時，順手查一趟晚餐後回旅館的車。車站旁的住宿和半山腰的木屋在地圖上可能只隔幾條街，拉著行李爬坡、等接駁車的時間卻差很多。'
    ],
    links:[['從卡貝爾橋走進琉森老城','/guide/swiss-alps#tour-lucerne-walk'],['琉森到因特拉肯的沿途停靠站','/guide/swiss-alps#day-2'],['瑞士國鐵時刻表查詢說明','https://www.sbb.ch/en/help-and-contact/products-services/timetable.html'],['看因特拉肯住宿與五天交通預算','/guide/swiss-alps#tips']]
   },
   {
    heading:'少女峰和費爾斯特，車票分開看',
    body:[
     '想搭登山火車看雪景，搜尋終點 Jungfraujoch。走艾格快線這一側，從 Grindelwald Terminal 搭纜車到 Eigergletscher，再換登山火車。手上已有通票，先核對涵蓋哪一段，再比較需要補買的來回票。',
     '喜歡在戶外沿著山壁看群峰，可以選費爾斯特（First）。從格林德瓦村裡的火車站走到纜車下站，營運方估計約八分鐘。查好當天最後一班下山纜車，再決定要走多遠，別把沿途的遊樂設施都算成纜車票內含。'
    ],
    links:[['少女峰鐵路的艾格快線轉乘圖','https://www.jungfrau.ch/en-gb/jungfraujoch-top-of-europe/'],['費爾斯特纜車下站位置','https://www.jungfrau.ch/en-gb/arrival-at-station-car-parks/valley-stations/first-cable-car-valley-station/'],['看少女峰登山鐵路票種','/guide/swiss-alps#tour-jungfraujoch'],['看費爾斯特來回纜車','/guide/swiss-alps#tour-first-cable-car']]
   },
   {
    heading:'山頂白茫茫，留半天給瀑布',
    body:[
     '如果山頂實況一片白，山谷裡卻看得見峭壁，可以把那半天換給勞特布龍嫩。從車站沿村內道路走向施陶巴赫瀑布，走出房子最密集的那一段，再回頭看瀑布和木屋落在一起的角度。',
     '在谷底看瀑布就能欣賞全景。想沿步道往高處走，先查季節開放情況和現場標示。已經訂了指定日期的高山車票，也要先確認改期條件。'
    ],
    links:[['施陶巴赫瀑布與步道資訊','https://www.jungfrau.ch/en-gb/lauterbrunnen/staubbach-falls/']]
   }
  ],
  itinerary:'瑞士五日鐵道自由行'
 },
 {
  slug:'queenstown',guide:'queenstown',name:'皇后鎮',date:'2026-12-22',photo:'queenstown0',
  title:'紐西蘭皇后鎮自由行，不開車怎麼去箭鎮？',
  summary:'不租車遊紐西蘭皇后鎮，從湖邊散步到花園、搭纜車看瓦卡蒂普湖，再去箭鎮逛老街。比較市中心和法蘭克頓住宿，查清直達箭鎮的 4 號與 2 號公車從哪搭。',
  intro:'選了湖景房，最該先查的可能是晚餐後那段上坡。皇后鎮的街道從湖邊往山上延伸，地圖上短短幾個街口，推著嬰兒車或拖著行李走起來就有差。不租車的兩天，先找出碼頭、回程公車站和旅館入口。',
  comparison:'從住處出發，選一條去箭鎮的路',
  choices:[
   ['住皇后鎮灣','先查經過市中心的 4 號公車，找往 Arrowtown 的方向。從鎮上可以直達，省去在法蘭克頓換車的時間。'],
   ['住法蘭克頓','從 Frankton Hub 搭 2 號公車去箭鎮。回程也查 2 號，確認抵達轉運站後還有車能接回住處。'],
   ['回程想去別處','出門和回程可以搭不同路線。例如從市區搭 4 號去，下午搭 2 號回法蘭克頓取行李。先核對寄存處的營業時間。']
  ],
  sections:[
   {
    heading:'直達箭鎮的公車，來回看不同方向',
    body:[
     '在 Orbus 查 4 號時，會先看到 Jacks Point 這個地名。這條線途中經過皇后鎮，去程要選終點是 Arrowtown 的班次。從箭鎮回市區才選往 Jacks Point 的方向，在皇后鎮下車。碰上改道，記得再查當天的臨時站位。',
     '到箭鎮先拍下回程站牌，挑好一班想搭的車。上午從白金漢街走到湖區博物館，拿份歷史街區地圖，沿著老店和礦工小屋散步。午餐後去看華人礦工聚落的遺構，回程前還有餘裕，再到箭河邊走一段。'
    ],
    links:[['Orbus 4 號公車，經皇后鎮市區','https://www.orc.govt.nz/orbus/queenstown-buses/check-your-timetables/4-jacks-point-to-arrowtown-via-queenstown'],['Orbus 2 號公車，從法蘭克頓出發','https://www.orc.govt.nz/orbus/queenstown-buses/check-your-timetables/2-frankton-hub-to-arrowtown'],['箭鎮歷史街區散步地圖與導覽','https://www.queenstownnz.co.nz/stories/post/must-do-heritage-activities-in-arrowtown/']]
   },
   {
    heading:'皇后鎮景點剩半天，沿湖走還是搭纜車？',
    body:[
     '剛抵達的下午，從皇后鎮灣沿 Marine Parade 走進花園。半島邊的環狀步道約兩公里，先看湖岸和對面的山，回程穿過花園走回街上。有人想早點坐下來，就約在原本出發的湖邊碰面。',
     '雲層高、山稜線很清楚時，把纜車留給傍晚，從山上看剛才走過的半島伸進瓦卡蒂普湖。想玩滑板車，另外確認最後入場時間，別只看纜車最後下山的時間。'
    ],
    links:[['皇后鎮觀光局的短程步道','https://www.queenstownnz.co.nz/stories/post/best-short-walks-in-queenstown-ranked-by-difficulty/'],['纜車和滑板車各自的營運時間','https://queenstown.skyline.co.nz/opening-hours/'],['皇后鎮花園到纜車站的步行路線','/guide/queenstown#day-1'],['恩斯洛號蒸汽船遊湖時間','/guide/queenstown#tour-earnslaw']]
   },
   {
    heading:'想把瓦納卡一起排進去，先算留在老街的時間',
    body:[
     '若最想看的是淘金史，搭公車自己去箭鎮，午餐和博物館都能慢慢來。若這趟南島行程只在皇后鎮落腳，又很想看瓦納卡湖，可以把其中一整天留給兩地的接送行程，訂之前先問清楚在箭鎮能停多久。',
     '離境那天還得回飯店取行李，就把湖邊散步移到最後一天。散步隨時能回頭，從外鎮搭車回來卻得等班次。'
    ],
    links:[['看箭鎮和瓦納卡湖一日遊的停留安排','/guide/queenstown#tour-arrowtown-wanaka'],['比較皇后鎮住宿位置與交通花費','/guide/queenstown#tips']]
   }
  ],
  itinerary:'皇后鎮兩日遊'
 }
]

export const destinationPath=(d:Destination)=>'destinations/'+d.slug
export const destinationFor=(key:string)=>destinations.find(d=>destinationPath(d)===key)
