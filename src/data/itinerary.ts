export type TimePeriod = 'morning' | 'noon' | 'afternoon' | 'sunset' | 'evening' | 'night';

export type NearbyCategory = 'food' | 'spot' | 'cafe' | 'shop';

export interface NearbyPlace {
  name: string;
  koreanName: string;
  category: NearbyCategory;
  distance: string;
  note: string;
  googleMapsUrl: string;
  naverMapUrl: string;
}

export interface StopItem {
  id: string;
  name: string;
  koreanName: string;
  timeLabel: string;
  isSuggestedTime: boolean;
  period: TimePeriod;
  position: [number, number, number];
  latLng: [number, number];
  cameraOffset: [number, number, number];
  icon: string;
  badgeColor: string;
  description: string;
  corgiLine: string;
  frenchieLine: string;
  droneShow?: boolean;
  googleMapsUrl: string;
  naverMapUrl: string;
  nearbySpots: NearbyPlace[];
}

export interface DayItinerary {
  id: string;
  dayNumber: number;
  dateLabel: string;
  weekday: string;
  title: string;
  routeLabel: string;
  themeEmoji: string;
  islandType: 'day1' | 'day2' | 'day3' | 'day4' | 'day5';
  defaultCamera: [number, number, number];
  summary: string;
  stops: StopItem[];
}

const gmap = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const nmap = (query: string) =>
  `https://map.naver.com/v5/search/${encodeURIComponent(query)}`;

const place = (
  name: string,
  koreanName: string,
  category: NearbyCategory,
  distance: string,
  note: string,
  mapQuery: string
): NearbyPlace => ({
  name,
  koreanName,
  category,
  distance,
  note,
  googleMapsUrl: gmap(mapQuery),
  naverMapUrl: nmap(mapQuery)
});

export const ITINERARY: DayItinerary[] = [
  {
    id: 'day1',
    dayNumber: 1,
    dateLabel: '2026/05/08',
    weekday: '週五',
    title: '啟程釜山・深夜烤肉',
    routeLabel: '小港機場 → 金海機場',
    themeEmoji: '✈️',
    islandType: 'day1',
    defaultCamera: [-8, 17, 19],
    summary: '下午從高雄小港起飛，晚間抵達釜山金海機場，入住西面飯店後直衝人氣 83獬豸烤肉開啟旅程！',
    stops: [
      {
        id: 'd1-khh',
        name: '高雄小港機場',
        koreanName: '가오슝 국제공항',
        timeLabel: '15:55 出發',
        isSuggestedTime: false,
        period: 'afternoon',
        position: [-14.2, 1, 8.8],
        latLng: [22.5771, 120.3499],
        cameraOffset: [7, 7, 9],
        icon: '🛫',
        badgeColor: '#5aa9e6',
        description: '正式出發前往釜山！建議提早 2 小時完成報到、托運與登機手續，準備迎接五天四夜的海港冒險。',
        corgiLine: '短腿準備起飛！我的零食袋都打包好了汪～',
        frenchieLine: '耳朵當機翼，飛去釜山吃烤肉啦！',
        googleMapsUrl: gmap('高雄國際機場'),
        naverMapUrl: nmap('가오슝 국제공항'),
        nearbySpots: [
          place('小港機場免稅店', '공항 면세점', 'shop', '航廈內', '上機前補貨伴手禮與防曬好物', '高雄國際機場 免稅店'),
          place('高雄咖啡輕食區', '공항 카페', 'cafe', '出境大廳', '登機前先補充一杯冰美式', '高雄國際機場 咖啡')
        ]
      },
      {
        id: 'd1-pus',
        name: '釜山金海機場',
        koreanName: '김해국제공항',
        timeLabel: '19:45 – 20:30',
        isSuggestedTime: false,
        period: 'sunset',
        position: [-12.6, 1, 0.4],
        latLng: [35.1795, 128.9382],
        cameraOffset: [7, 7, 9],
        icon: '🛬',
        badgeColor: '#f5a65b',
        description: '降落釜山！辦理入境後可領取行李、購買或儲值 T-money / WOWPASS，搭輕軌或機場巴士進市區。',
        corgiLine: '聞到釜山的海風啦！快去拿行李衝市區～',
        frenchieLine: '換錢、WOWPASS、輕軌卡片 check！',
        googleMapsUrl: gmap('Gimhae International Airport Busan'),
        naverMapUrl: nmap('김해국제공항'),
        nearbySpots: [
          place('CU 便利商店（機場店）', 'CU 김해공항점', 'shop', '1F 入境大廳', '買香蕉牛奶、紫菜飯捲和交通卡超方便', '김해국제공항 CU'),
          place('機場輕軌站', '부산김해경전철 공항역', 'spot', '步行 3 分', '直通沙上站轉乘地鐵 2 號線進西面', '부산김해경전철 공항역')
        ]
      },
      {
        id: 'd1-hotel',
        name: '飯店 Check-in',
        koreanName: '호텔 체크인',
        timeLabel: '21:30 抵達',
        isSuggestedTime: false,
        period: 'evening',
        position: [-2.4, 1, -2.6],
        latLng: [35.1578, 129.0598],
        cameraOffset: [8, 7, 10],
        icon: '🏨',
        badgeColor: '#9b72cf',
        description: '抵達市區飯店辦理入住、放好戰利品箱子，稍微梳洗後就準備出門吃宵夜烤肉囉！',
        corgiLine: '先滾兩下床鋪！等等一定要吃爆豬五花～',
        frenchieLine: '行李箱先躺平，肚子已經在打鼓了！',
        googleMapsUrl: gmap('Seomyeon Busan Hotel'),
        naverMapUrl: nmap('서면 호텔'),
        nearbySpots: [
          place('西面夜市布帳馬車', '서면 포장마차 거리', 'food', '步行 5 分', '很有韓劇感的宵夜魚板湯與辣炒年糕', '서면 포장마차'),
          place('Olive Young 西面店', '올리브영 서면', 'shop', '步行 4 分', '第一晚就能先買面膜跟急救保養', '올리브영 서면')
        ]
      },
      {
        id: 'd1-83bbq',
        name: '83獬豸烤肉',
        koreanName: '83해치',
        timeLabel: '22:00 – 23:30',
        isSuggestedTime: true,
        period: 'night',
        position: [0.6, 1, 0.1],
        latLng: [35.1544, 129.0609],
        cameraOffset: [7, 6, 9],
        icon: '🥩',
        badgeColor: '#ef5b5b',
        description: '西面超人氣排隊韓式烤肉！厚切豬五花與梅花肉由店員代烤到焦脆多汁，配上生菜與泡菜超滿足。',
        corgiLine: '滋滋滋～是炭火五花肉的味道！肥肉太香了！',
        frenchieLine: '這盤我先保護起來，大家慢慢來～',
        googleMapsUrl: gmap('83해치 부산 서면'),
        naverMapUrl: nmap('83해치'),
        nearbySpots: [
          place('西面田浦咖啡街', '전포카페거리', 'cafe', '步行 6 分', '文青甜點與夜間小酒館聚集地', '전포카페거리'),
          place('糖餅小攤', '부산 씨앗호떡', 'food', '步行 5 分', '外脆內甜堅果香氣，當烤肉後甜點剛剛好', '서면 호떡'),
          place('釜山烤腸街', '서면 곱창골목', 'food', '步行 7 分', '如果還有戰力可以續攤鹽烤大腸', '서면 곱창')
        ]
      }
    ]
  },
  {
    id: 'day2',
    dayNumber: 2,
    dateLabel: '2026/05/09',
    weekday: '週六',
    title: '西面血拚・廣安里無人機秀',
    routeLabel: '西面 → 廣安里',
    themeEmoji: '✨',
    islandType: 'day2',
    defaultCamera: [6, 16, 19],
    summary: '白天逛爆西面地下街、大啖松亭 3 代豬肉湯飯；傍晚散步廣安里沙灘，晚上欣賞超震撼的 M 無人機燈光秀！',
    stops: [
      {
        id: 'd2-seomyeon',
        name: '西面地下街',
        koreanName: '서면 지하상가',
        timeLabel: '10:30 – 12:30',
        isSuggestedTime: true,
        period: 'morning',
        position: [-2.1, 1, -1.6],
        latLng: [35.1579, 129.0591],
        cameraOffset: [8, 7, 10],
        icon: '🛍️',
        badgeColor: '#5ad1a0',
        description: '釜山最好逛的地下商圈之一，服飾、飾品、彩妝、手機殼應有盡有，雨天或大太陽都超舒適！',
        corgiLine: '狗狗衣服店在哪？我要買帥氣方塊帽！',
        frenchieLine: '小心不要買到行李箱塞不下喔～',
        googleMapsUrl: gmap('Seomyeon Underground Shopping Center'),
        naverMapUrl: nmap('서면지하상가'),
        nearbySpots: [
          place('NC 百貨西面店', 'NC백화점 서면점', 'shop', '步行 6 分', '鞋款、童裝與品牌折扣很好逛', 'NC백화점 서면점'),
          place('田浦咖啡街', '전포카페거리', 'cafe', '步行 8 分', '逛累了順路找間韓系咖啡廳拍美照', '전포카페거리')
        ]
      },
      {
        id: 'd2-soup',
        name: '松亭3代豬肉湯飯',
        koreanName: '송정3대국밥',
        timeLabel: '12:45 – 14:00',
        isSuggestedTime: true,
        period: 'noon',
        position: [-0.9, 1, -2.5],
        latLng: [35.1558, 129.0558],
        cameraOffset: [7, 6, 9],
        icon: '🍲',
        badgeColor: '#f7b267',
        description: '傳承三代的釜山經典豬肉湯飯！乳白湯頭清爽鮮甜，加一點蝦醬、韭菜與辣醬拌開超級順口。',
        corgiLine: '熱呼呼的湯飯最讚了，記得多加一點韭菜～',
        frenchieLine: '咕嚕咕嚕～吸麵條加泡飯一次滿足！',
        googleMapsUrl: gmap('송정3대국밥 부산'),
        naverMapUrl: nmap('송정3대국밥'),
        nearbySpots: [
          place('西面市場刀削麵', '서면시장 기장손칼국수', 'food', '步行 2 分', '就在湯飯街旁，湯頭濃郁份量超實在', '기장손칼국수 서면'),
          place('西面魚板小店', '서면 어묵', 'food', '步行 3 分', '經典釜山魚板串配上熱高湯', '서면 어묵'),
          place('Compose / Mega 咖啡', '메가커피 서면', 'cafe', '步行 2 分', '平價超大杯冰美式與水果冰沙', '메가커피 서면')
        ]
      },
      {
        id: 'd2-gwangalli-walk',
        name: '廣安里海水浴場散步',
        koreanName: '광안리 해수욕장',
        timeLabel: '17:30 – 19:30',
        isSuggestedTime: true,
        period: 'sunset',
        position: [4.8, 1, 0.2],
        latLng: [35.1532, 129.1189],
        cameraOffset: [9, 6, 11],
        icon: '🌅',
        badgeColor: '#ff8a5b',
        description: '黃昏時分的廣安里沙灘與海景咖啡廳最浪漫！可以先卡位吃晚餐或外帶炸雞，等待廣安大橋點燈。',
        corgiLine: '橘子色夕陽打在廣安大橋上，肥屁股也發光了！',
        frenchieLine: '海風吹得耳朵飛起來，快幫我拍海邊大片！',
        googleMapsUrl: gmap('Gwangalli Beach Busan'),
        naverMapUrl: nmap('광안리 해수욕장'),
        nearbySpots: [
          place('廣安里海景咖啡街', '광안리 카페거리', 'cafe', '海邊第一排', '整排落地窗直視廣安大橋，建議提早卡位', '광안리 카페거리'),
          place('水邊最高豬肉湯飯', '수변최고돼지국밥 민락본점', 'food', '步行 8 分', '廣安里超夯排隊名店，肉片厚實', '수변최고돼지국밥 민락본점'),
          place('韓式炸雞外帶野餐', '광안리 치킨', 'food', '沙灘旁', '買盒蒜味/蜂蜜炸雞配海風等無人機秀', '광안리 치킨')
        ]
      },
      {
        id: 'd2-drone',
        name: '廣安里M無人機燈光秀',
        koreanName: '광안리 M 드론 라이트쇼',
        timeLabel: '20:00、22:00',
        isSuggestedTime: false,
        period: 'night',
        position: [5.6, 1, 0.5],
        latLng: [35.1530, 129.1205],
        cameraOffset: [9, 7, 13],
        icon: '🎆',
        badgeColor: '#4cc9f0',
        description: '每週六晚間在廣安里海面上空上演的夢幻無人機燈光秀！數百架無人機在廣安大橋前變化出震撼圖案，兩場 20:00、22:00 都超值得看。',
        corgiLine: '哇！天空裡出現會發光的愛心和狗狗啦！！',
        frenchieLine: '快看廣安大橋上面！今晚我是最閃亮的法鬥！',
        droneShow: true,
        googleMapsUrl: gmap('Gwangalli M Drone Light Show'),
        naverMapUrl: nmap('광안리 M 드론 라이트쇼'),
        nearbySpots: [
          place('民樂水邊公園', '민락수변공원', 'spot', '步行 10 分', '當地人超愛吹海風看橋景夜景的熱門點', '민락수변공원'),
          place('廣安里夜市/烤貝殼', '광안리 조개구이', 'food', '步行 6 分', '看完秀來一份起司烤扇貝當宵夜', '광안리 조개구이'),
          place('Millac the Market', '밀락더마켓', 'spot', '步行 12 分', '海景階梯文創市集，好拍又好逛', '밀락더마켓')
        ]
      }
    ]
  },
  {
    id: 'day3',
    dayNumber: 3,
    dateLabel: '2026/05/10',
    weekday: '週日',
    title: '海雲台全攻略・高空夜景汗蒸幕',
    routeLabel: '海雲台',
    themeEmoji: '🌊',
    islandType: 'day3',
    defaultCamera: [16, 16, 14],
    summary: '超豐富的海雲台與東釜山一日！從海邊膠囊列車、灌籃高手平交道一路玩到斜坡滑車、樂天園區，再衝 100 樓觀景台與汗蒸幕收尾。',
    stops: [
      {
        id: 'd3-capsule',
        name: '膠囊列車',
        koreanName: '해운대 블루라인파크 스카이캡슐',
        timeLabel: '09:30 – 10:30',
        isSuggestedTime: true,
        period: 'morning',
        position: [11.2, 1, -1.2],
        latLng: [35.1591, 129.1704],
        cameraOffset: [8, 7, 10],
        icon: '🚋',
        badgeColor: '#ff6b6b',
        description: '海雲台最具代表性的彩色天空膠囊列車！沿著高架海景軌道緩緩前進，窗外就是整片蔚藍釜山海。',
        corgiLine: '我們坐上小方塊彩虹車廂囉，海景 100 分！',
        frenchieLine: '慢慢開～每轉一個彎都想按快門！',
        googleMapsUrl: gmap('Haeundae Blueline Park Mipo Station'),
        naverMapUrl: nmap('해운대 블루라인파크 미포정거장'),
        nearbySpots: [
          place('尾浦老奶奶元祖湯飯', '미포할매국밥', 'food', '尾浦站旁', '搭車前來碗熱湯補充滿滿體力', '미포할매국밥'),
          place('尾浦海景咖啡廳', '미포 카페', 'cafe', '步行 3 分', '藍白海岸風裝潢超好拍', '해운대 미포 카페')
        ]
      },
      {
        id: 'd3-slamdunk',
        name: '灌籃高手鐵道',
        koreanName: '청사포 다릿돌전망대 건널목',
        timeLabel: '10:40 – 11:20',
        isSuggestedTime: true,
        period: 'morning',
        position: [13.5, 1, -2.5],
        latLng: [35.1623, 129.1912],
        cameraOffset: [7, 6, 9],
        icon: '🏀',
        badgeColor: '#f77f00',
        description: '青沙浦站旁的經典海岸平交道！背景是大海與紅白燈塔，列車經過瞬間超像動漫名場面，拍照務必注意安全。',
        corgiLine: '叮叮叮～列車來了，快幫我拍背影青春照！',
        frenchieLine: '教練，我想打籃球…也想吃青沙浦烤貝！',
        googleMapsUrl: gmap('Cheongsapo Railroad Crossing Busan'),
        naverMapUrl: nmap('청사포 건널목'),
        nearbySpots: [
          place('青沙浦紅白雙燈塔', '청사포 쌍둥이 등대', 'spot', '步行 4 分', '超經典海港地標，晴天拍起來像明信片', '청사포 등대'),
          place('青沙浦烤扇貝一條街', '청사포 조개구이', 'food', '步行 3 分', '現烤起司扇貝與鮮蝦，海味爆棚', '청사포 조개구이'),
          place('青沙浦海景咖啡 Diart', '디아트커피 청사포', 'cafe', '步行 5 分', '坐擁平交道與海景的熱門咖啡廳', '청사포 디아트커피')
        ]
      },
      {
        id: 'd3-luge',
        name: 'Skyline Luge 斜坡滑車',
        koreanName: '스카이라인 루지 부산',
        timeLabel: '11:45 – 13:00',
        isSuggestedTime: true,
        period: 'noon',
        position: [13.6, 1, -6.8],
        latLng: [35.1931, 129.2162],
        cameraOffset: [8, 7, 10],
        icon: '🏎️',
        badgeColor: '#4ecdc4',
        description: '超刺激又好上手的下坡滑車體驗！搭空中吊椅上山，再順著彎道一路飆風滑下，推薦買 2～3 次票玩個過癮。',
        corgiLine: '趴低風阻比較小！看我短腿過彎飄移～',
        frenchieLine: '安全帽戴好，這場比賽我一定要贏！',
        googleMapsUrl: gmap('Skyline Luge Busan'),
        naverMapUrl: nmap('스카이라인 루지 부산'),
        nearbySpots: [
          place('海東龍宮寺', '해동용궁사', 'spot', '車程 6 分', '超壯觀的臨海古剎，時間允許很推薦順遊', '해동용궁사'),
          place('機張手工刀削麵', '기장 손칼국수', 'food', '車程 8 分', '在地人氣小吃，湯鮮麵 Q', '기장 칼국수')
        ]
      },
      {
        id: 'd3-brick',
        name: '積木樂園',
        koreanName: '브릭캠퍼스 부산',
        timeLabel: '13:15 – 14:15',
        isSuggestedTime: true,
        period: 'afternoon',
        position: [14.2, 1, -3.2],
        latLng: [35.1945, 129.2122],
        cameraOffset: [7, 6, 9],
        icon: '🧱',
        badgeColor: '#ffd166',
        description: '就在樂天園區旁邊的積木主題館，充滿精緻的積木模型與互動區，跟今天的 Minecraft 方塊世界簡直絕配！',
        corgiLine: '這裡跟我們住的方塊島好像，都是積木做的！',
        frenchieLine: '我要把法鬥雕像也擺進去展覽～',
        googleMapsUrl: gmap('Brick Campus Busan'),
        naverMapUrl: nmap('브릭캠퍼스 부산'),
        nearbySpots: [
          place('積木漢堡／主題輕食', '브릭캠퍼스 카페', 'cafe', '園區內', '造型可愛的積木風點心與飲品', '브릭캠퍼스 부산')
        ]
      },
      {
        id: 'd3-lotte',
        name: '樂天Outlet、樂天世界',
        koreanName: '롯데월드 어드벤처 부산',
        timeLabel: '14:30 – 16:45',
        isSuggestedTime: true,
        period: 'afternoon',
        position: [15.8, 1, -4.1],
        latLng: [35.1959, 129.2134],
        cameraOffset: [9, 8, 11],
        icon: '🏰',
        badgeColor: '#ff70a6',
        description: '釜山最大主題樂園與美式風格 Outlet！城堡超好拍，喜歡刺激設施或想撿運動品牌折扣都能一次滿足。',
        corgiLine: '城堡前面快拍一張！我們是方塊王國的王子～',
        frenchieLine: 'Outlet 的運動鞋在呼喚我了！',
        googleMapsUrl: gmap('Lotte World Adventure Busan'),
        naverMapUrl: nmap('롯데월드 어드벤처 부산'),
        nearbySpots: [
          place('樂天 Outlet 美食街', '롯데프리미엄아울렛 동부산 푸드코트', 'food', '步行 3 分', '韓式炸豬排、石鍋拌飯選擇超多', '롯데프리미엄아울렛 동부산'),
          place('松亭海水浴場咖啡', '송정해수욕장 카페', 'cafe', '車程 6 分', '衝浪勝地旁的文青吐司與海景店', '송정해수욕장 카페')
        ]
      },
      {
        id: 'd3-xthesky',
        name: '釜山 X the SKY',
        koreanName: '부산 엑스더스카이',
        timeLabel: '17:30 – 18:30',
        isSuggestedTime: true,
        period: 'sunset',
        position: [9.2, 1, 0.6],
        latLng: [35.1599, 129.1695],
        cameraOffset: [10, 9, 12],
        icon: '🏙️',
        badgeColor: '#f4a261',
        description: '位於海雲台 LCT 98～100 樓的超高空觀景台，360 度俯瞰海雲台沙灘、廣安大橋與金色日落，還有透明天空步道！',
        corgiLine: '好高喔！從 100 樓看海雲台大家都變小方塊了～',
        frenchieLine: '這片夕陽配海景根本無敵！',
        googleMapsUrl: gmap('BUSAN X the SKY'),
        naverMapUrl: nmap('부산 엑스더스카이'),
        nearbySpots: [
          place('海雲台傳統市場', '해운대 전통시장', 'food', '步行 10 分', '必吃盲鰻、糖餅、辣炒年糕與魚板', '해운대 전통시장'),
          place('海雲台砂鍋雪濃湯', '해운대 맛집', 'food', '步行 6 分', '逛完觀景台吃碗熱騰騰韓式料理', '해운대 엘시티 맛집')
        ]
      },
      {
        id: 'd3-starbucks',
        name: '星巴克 海雲臺 X the SKY 店',
        koreanName: '스타벅스 해운대엑스더스카이점',
        timeLabel: '18:30 – 19:10',
        isSuggestedTime: true,
        period: 'evening',
        position: [10.2, 1, 0.8],
        latLng: [35.1602, 129.1698],
        cameraOffset: [9, 8, 10],
        icon: '☕',
        badgeColor: '#2a9d8f',
        description: '全球最高星巴克之一！位於 99 樓，點杯韓國限定飲品坐在窗邊看城市慢慢亮起燈光，儀式感滿分。',
        corgiLine: '在雲端喝一杯咖啡，腿短也可以站得很高！',
        frenchieLine: '快看看有沒有釜山限定城市杯～',
        googleMapsUrl: gmap('Starbucks Haeundae X the SKY'),
        naverMapUrl: nmap('스타벅스 해운대엑스더스카이점'),
        nearbySpots: [
          place('LCT 商圈甜點店', '해운대 엘시티 카페', 'cafe', '1F 大廳', '可頌、義式冰淇淋都很受歡迎', '해운대 엘시티 디저트')
        ]
      },
      {
        id: 'd3-oasis',
        name: 'Club D Oasis 汗蒸幕水上樂園',
        koreanName: '클럽디오아시스',
        timeLabel: '19:30 – 22:00',
        isSuggestedTime: true,
        period: 'night',
        position: [10.8, 1, 0.6],
        latLng: [35.1604, 129.1688],
        cameraOffset: [9, 7, 11],
        icon: '♨️',
        badgeColor: '#48cae4',
        description: '就在 LCT 同棟的海景五星級汗蒸幕與水上樂園！一整天暴走後，泡湯、蒸桑拿、吃烤雞蛋喝甜米露超療癒。',
        corgiLine: '綁上羊角毛巾！肥肥柯基要變蒸餾柯基了～',
        frenchieLine: '甜米露配水煮蛋，一天疲勞瞬間歸零！',
        googleMapsUrl: gmap('Club D Oasis Busan'),
        naverMapUrl: nmap('클럽디오아시스'),
        nearbySpots: [
          place('汗蒸幕小吃部', '찜질방 식혜', 'food', '館內', '必點冰甜米露 식혜＋燻製雞蛋 맥반석계란', '클럽디오아시스'),
          place('海雲台沙灘夜間散步', '해운대 해수욕장', 'spot', '出館即達', '泡完湯吹海風散步超舒服', '해운대 해수욕장')
        ]
      }
    ]
  },
  {
    id: 'day4',
    dayNumber: 4,
    dateLabel: '2026/05/11',
    weekday: '週一',
    title: '彩色山城・松島纜車・南浦逛街',
    routeLabel: '松島',
    themeEmoji: '🚡',
    islandType: 'day4',
    defaultCamera: [-4, 16, 22],
    summary: '釜山西南岸與影島最經典的色彩與海景路線！甘川洞彩色屋、松島海上纜車、沉浸式 ARTE MUSEUM、白淺灘海岸步道與南浦地下商街。',
    stops: [
      {
        id: 'd4-gamcheon',
        name: '甘川洞文化村',
        koreanName: '감천문화마을',
        timeLabel: '09:30 – 11:30',
        isSuggestedTime: true,
        period: 'morning',
        position: [-6.75, 3.7, 4.5],
        latLng: [35.0975, 129.0106],
        cameraOffset: [9, 8, 11],
        icon: '🏘️',
        badgeColor: '#ff9f1c',
        description: '被譽為「韓國馬丘比丘」的繽紛階梯山城！必拍小王子與沙漠狐狸雕像、彩色牆壁巷弄與可愛明信片小店。',
        corgiLine: '這些彩色房子一格一格堆起來，超像我們的家！',
        frenchieLine: '排隊跟小王子合照，我臉比較圓應該最上相～',
        googleMapsUrl: gmap('Gamcheon Culture Village Busan'),
        naverMapUrl: nmap('감천문화마을'),
        nearbySpots: [
          place('小王子展望台', '감천문화마을 어린왕자', 'spot', '村內必拍', '俯瞰整座彩色屋頂海景的最佳角度', '감천문화마을 어린왕자'),
          place('Avant Garde 咖啡', '감천문화마을 아방가르드', 'cafe', '步行 3 分', '視野超讚的露台景觀咖啡', '감천문화마을 아방가르드'),
          place('甘川洞糖餅 / 魚板', '감천문화마을 호떡', 'food', '入口商店街', '邊走邊吃的暖胃小點心', '감천문화마을 맛집')
        ]
      },
      {
        id: 'd4-songdo',
        name: '松島海上纜車',
        koreanName: '송도해상케이블카',
        timeLabel: '12:00 – 13:30',
        isSuggestedTime: true,
        period: 'noon',
        position: [-5.2, 1, 7.6],
        latLng: [35.0762, 129.0235],
        cameraOffset: [9, 7, 11],
        icon: '🚡',
        badgeColor: '#00b4d8',
        description: '飛越松島灣海面的透明水晶車廂！腳下就是碧藍大海與岩石海岸，抵達岩南公園後還能順遊龍宮雲橋。',
        corgiLine: '纜車飛在海上！透明地板讓我不敢往下看啦～',
        frenchieLine: '從空中看松島海灣超級壯觀！',
        googleMapsUrl: gmap('Songdo Marine Cable Car Busan'),
        naverMapUrl: nmap('송도해상케이블카'),
        nearbySpots: [
          place('松島龍宮雲橋', '송도용궁구름다리', 'spot', '岩南公園側', '懸空跨海步道，海風吹起來超暢快', '송도용궁구름다리'),
          place('松島烤貝 / 海鮮鍋', '송도 조개구이', 'food', '海邊第一排', '午餐順便補充新鮮釜山海產', '송도해수욕장 맛집'),
          place('松島天空步道', '송도 구름산책로', 'spot', '步行 5 分', '造型優雅的海上彎曲步道', '송도 구름산책로')
        ]
      },
      {
        id: 'd4-arte',
        name: 'ARTE MUSEUM',
        koreanName: '아르떼뮤지엄 부산',
        timeLabel: '14:15 – 15:45',
        isSuggestedTime: true,
        period: 'afternoon',
        position: [0.1, 1, 8.6],
        latLng: [35.0942, 129.0642],
        cameraOffset: [8, 7, 10],
        icon: '🎨',
        badgeColor: '#9d4edd',
        description: '影島超大規模沉浸式光影美術館！結合海浪、花海、森林投影與環繞音效香氛，隨便一拍都是電影級畫面。',
        corgiLine: '哇～地板上有好多發光的花跟海浪在動耶！',
        frenchieLine: '這個光影房間超像異世界，快幫我錄影！',
        googleMapsUrl: gmap('ARTE MUSEUM BUSAN'),
        naverMapUrl: nmap('아르떼뮤지엄 부산'),
        nearbySpots: [
          place('影島海女村', '영도 해녀촌', 'food', '車程 10 分', '海邊岩岸現切海鮮與海膽紫菜飯捲', '영도 해녀촌'),
          place('影島大型海景烘焙坊', '피아크 카페', 'cafe', '步行 8 分', '工業風超大空間與絕美港口視野', '영도 피아크')
        ]
      },
      {
        id: 'd4-huinnyeoul',
        name: '白淺灘文化村',
        koreanName: '흰여울문화마을',
        timeLabel: '16:15 – 17:45',
        isSuggestedTime: true,
        period: 'sunset',
        position: [-1.6, 1, 10.2],
        latLng: [35.0789, 129.0449],
        cameraOffset: [8, 6, 10],
        icon: '🌊',
        badgeColor: '#56cfe1',
        description: '影島懸崖邊的藍白海岸村落，有「釜山聖托里尼」之稱！沿著海岸隧道與咖啡廳散步看夕陽超級惬意。',
        corgiLine: '白牆配藍海，好想住在這裡每天追夕陽～',
        frenchieLine: '聽說海岸隧道拍照超有名，衝呀！',
        googleMapsUrl: gmap('Huinnyeoul Culture Village'),
        naverMapUrl: nmap('흰여울문화마을'),
        nearbySpots: [
          place('白淺灘海岸隧道', '흰여울 해안터널', 'spot', '村落下方步道', '最熱門的剪影打卡洞穴拱門', '흰여울 해안터널'),
          place('影島海鮮拉麵', '영도 해물라면', 'food', '海邊小店', '配海景吃一碗滿滿鮮蝦淡菜的拉麵', '흰여울 해물라면'),
          place('藍白懸崖咖啡廳', '흰여울 카페', 'cafe', '沿路超多間', '挑一間二樓露台看日落最享受', '흰여울문화마을 카페')
        ]
      },
      {
        id: 'd4-nampo',
        name: '南浦地下商街',
        koreanName: '남포지하쇼핑센터',
        timeLabel: '18:30 – 20:30',
        isSuggestedTime: true,
        period: 'evening',
        position: [-3.0, 1, 5.8],
        latLng: [35.0979, 129.0358],
        cameraOffset: [8, 7, 10],
        icon: '🛒',
        badgeColor: '#f15bb5',
        description: '串聯南浦洞、BIFF 廣場與札嘎其市場的逛街聖地！買伴手禮、衣服、美妝與吃在地小吃一站搞定。',
        corgiLine: '最後一晚要把口袋塞滿零食跟糖餅才回家！',
        frenchieLine: 'BIFF 廣場堅果糖餅一定還要再吃一顆！',
        googleMapsUrl: gmap('Nampo Underground Shopping Center Busan'),
        naverMapUrl: nmap('남포지하쇼핑센터'),
        nearbySpots: [
          place('BIFF 廣場堅果糖餅', '비프광장 씨앗호떡', 'food', '步行 5 分', '釜山必吃人氣排隊小吃，酥脆香甜', '비프광장 씨앗호떡'),
          place('札嘎其海鮮市場', '자갈치시장', 'food', '步行 6 分', '釜山最大海港魚市場，超熱鬧', '자갈치시장'),
          place('國際市場 / 富平罐頭夜市', '부평깡통시장', 'spot', '步行 8 分', '夜晚燈光熱鬧、超多異國與韓式街頭美食', '부평깡통시장')
        ]
      }
    ]
  },
  {
    id: 'day5',
    dayNumber: 5,
    dateLabel: '2026/05/12',
    weekday: '週二',
    title: '滿載而歸・告別釜山',
    routeLabel: '金海機場 → 小港機場',
    themeEmoji: '🏡',
    islandType: 'day5',
    defaultCamera: [-10, 17, 20],
    summary: '整理滿滿戰利品退房，前往金海機場辦理退稅與最後免稅採買，帶著開心回憶飛回高雄小港！',
    stops: [
      {
        id: 'd5-checkout',
        name: '飯店退房 & 最後採買',
        koreanName: '호텔 체크아웃',
        timeLabel: '09:30 – 11:00',
        isSuggestedTime: true,
        period: 'morning',
        position: [-2.4, 1, -2.6],
        latLng: [35.1578, 129.0598],
        cameraOffset: [8, 7, 10],
        icon: '🧳',
        badgeColor: '#ffb703',
        description: '確認護照、充電器與所有戰利品收進行李箱，順道買份海苔、魚板禮盒或咖啡牛奶再出發去機場。',
        corgiLine: '行李箱拉鍊快爆開啦～法鬥快幫忙坐上去壓！',
        frenchieLine: '再檢查一次床底下，不要忘記我們的小零食！',
        googleMapsUrl: gmap('Seomyeon Lotte Mart Busan'),
        naverMapUrl: nmap('서면 롯데마트'),
        nearbySpots: [
          place('樂天超市 / 大型超商', '롯데마트 부산점', 'shop', '市區交通便利', '掃貨韓國泡麵、餅乾與海苔禮盒', '롯데마트 부산'),
          place('古來思魚板禮盒', '고래사어묵', 'food', '西面 / 機場可買', '超受歡迎的釜山經典伴手禮', '고래사어묵')
        ]
      },
      {
        id: 'd5-pus-depart',
        name: '金海機場 報到與退稅',
        koreanName: '김해국제공항 출국장',
        timeLabel: '12:00 – 14:00',
        isSuggestedTime: true,
        period: 'noon',
        position: [-12.6, 1, 0.4],
        latLng: [35.1795, 128.9382],
        cameraOffset: [8, 7, 10],
        icon: '🛫',
        badgeColor: '#5aa9e6',
        description: '建議提前 2.5 小時抵達金海機場辦理托運、退稅、安檢與免稅店取貨，還有時間的話就在航廈吃最後一碗湯飯！',
        corgiLine: '退稅單準備好！機場的魚板看起來也好好吃～',
        frenchieLine: '謝謝釜山五天的海風與美食，我們下次見！',
        googleMapsUrl: gmap('Gimhae International Airport Departure'),
        naverMapUrl: nmap('김해국제공항'),
        nearbySpots: [
          place('機場美食街韓式料理', '김해공항 식당가', 'food', '航廈內', '最後補吃石鍋拌飯、辣牛肉湯飯', '김해국제공항 식당'),
          place('金海機場免稅店', '김해공항 면세점', 'shop', '出境管制區', '最後補齊香氛、保養品與伴手禮', '김해국제공항 면세점')
        ]
      },
      {
        id: 'd5-khh-return',
        name: '返抵高雄小港機場',
        koreanName: '가오슝 국제공항 도착',
        timeLabel: '16:30 抵達',
        isSuggestedTime: true,
        period: 'afternoon',
        position: [-14.2, 1, 8.8],
        latLng: [22.5771, 120.3499],
        cameraOffset: [8, 7, 10],
        icon: '🏡',
        badgeColor: '#8ac926',
        description: '平安降落高雄！滿滿的照片、戰利品與美食回憶大豐收，回家好好睡一覺吧。',
        corgiLine: '到家囉！下次還要一起飛去下一座方塊城市汪～',
        frenchieLine: '完美旅程通關！EXP +9999 ✨',
        googleMapsUrl: gmap('高雄國際機場'),
        naverMapUrl: nmap('가오슝 국제공항'),
        nearbySpots: [
          place('高雄捷運小港機場站', '高雄捷運 高雄國際機場站', 'spot', '出境即達', '輕鬆轉乘返家休息', '高雄國際機場捷運站')
        ]
      }
    ]
  }
];
