# 釜山 5 日遊 × Minecraft 3D 方塊世界

[![Live Demo - GitHub Pages](https://img.shields.io/badge/Live_Demo-GitHub_Pages-43a047?style=for-the-badge&logo=githubpages&logoColor=white)](https://robfrkiller.github.io/busanTrip2026/)

🔗 **線上預覽**：[https://robfrkiller.github.io/busanTrip2026/](https://robfrkiller.github.io/busanTrip2026/)

以 **肥肥柯基** 與 **白法鬥** 為雙主角的互動式釜山 5 日旅遊行程網頁！依據 [busan.png](busan.png) 製作，採用 **Minecraft 像素方塊風格**，並整合 **3D 微縮釜山世界**、**俯視平面模式** 與 **OpenStreetMap 真實地圖** 三種視角。

## 功能特色

- **5.0× 真實相對地理釜山方塊地圖**
  - 依釜山實際東西南北方位配置洛東江、金海機場、西面、廣安里與廣安大橋、海雲台、東釜山、甘川洞、松島、南浦與影島，以及西南角高雄小港機場出發小島。
  - 使用 `THREE.InstancedMesh` 批次渲染 260+ 棟韓系公寓與市區建築、220+ 棵山林與春季櫻花樹、100+ 塊海岸礁岩、釜山北港貨櫃碼頭與門式起重機、移動中的汽車／公車／帆船／海鷗。
- **雙主角互動與專屬動畫**
  - **肥肥柯基** 與 **白法鬥** 會沿著行程路線小跑步移動，點擊狗狗會開心跳躍、原地轉圈並顯示像素對話氣泡。
  - **機場航段（小港 ↔ 金海）**：兩隻狗狗會搭乘方塊飛機沿高拋物線飛越海峽。
  - **釜山 X the SKY / 99F 星巴克**：搭乘透明玻璃電梯垂直升上 100F 金色觀景樓頂。
  - **松島海上纜車**：走到登車月台後跳上移動中的水晶纜車，在兩座鐵塔間開心來回搖擺。
  - **廣安里 M 無人機燈光秀**：自動切換為星空海面，於廣安大橋上空升起 64 顆發光方塊無人機變換愛心、狗狗臉、星星與海浪圖形。
- **三種地圖模式自由切換**
  - **3D 方塊模式**：完整立體地標、動態晝夜光影與氛圍。
  - **俯視模式**：隱藏所有 3D 建築與地標，垂直俯瞰整座釜山平面路線與主角位置。
  - **真實地圖模式（OpenStreetMap / Leaflet）**：真實 GPS 經緯度與路線，切換站點時以 **2 秒定速** 平滑移動／飛行。
- **實用的旅遊 HUD（Minecraft 像素介面）**
  - Day 1 ～ Day 5 每日切換、時間軸與「**自動巡禮**」倒數進度條（左側目前站點底部顯示）。
  - 附近知名景點／必吃小吃圖鑑卡：含韓文店名 **一鍵複製**、**Google Maps** 與 **Naver Map** 導航連結。
  - 預設靜音的選配 **8-bit Web Audio 音效開關**。
  - 完整支援電腦與手機 RWD 版面（手機版支援 `◀ / ▶` 上下站快速切換）。

## 5 日行程總覽

| 天數 | 日期 | 路線主題 | 站點 |
| --- | --- | --- | --- |
| Day 1 | 2026/05/08 (五) | 小港機場 → 金海機場 | 高雄小港機場 (15:55)、釜山金海機場 (19:45–20:30)、飯店 (21:30)、83獬豸烤肉 |
| Day 2 | 2026/05/09 (六) | 西面 → 廣安里 | 西面地下街、松亭3代豬肉湯飯、廣安里散步、廣安里 M 無人機燈光秀 (20:00、22:00) |
| Day 3 | 2026/05/10 (日) | 海雲台 | 膠囊列車、灌籃高手鐵道、Skyline Luge 斜坡滑車、積木樂園、樂天 Outlet／樂天世界、釜山 X the SKY、星巴克 X the SKY、Club D Oasis |
| Day 4 | 2026/05/11 (一) | 松島 | 甘川洞文化村、松島海上纜車、ARTE MUSEUM、白淺灘文化村、南浦地下商街 |
| Day 5 | 2026/05/12 (二) | 金海機場 → 小港機場 | 退房 & 最後採買、金海機場報到與退稅、返抵高雄小港機場 |

> 原始行程表未填寫的時段皆已補上建議時間，並於介面標示「**建議時間**」。

## 操作方式

- **`W` / `A` / `S` / `D`**：依目前鏡頭方向平滑移動視角（3D、俯視、真實地圖皆支援）
- **`Space`（或點擊「🎯 找狗狗」）**：保持原本鏡頭遠近與角度，平滑對焦並持續跟隨兩位主角
- **滑鼠拖曳 / 滾輪**：旋轉與縮放視角（手動移動會自動解除跟隨）
- **點擊狗狗或站點光柱**：觸發狗狗開心互動或切換站點

## 技術棧

- **Vite 8** + **TypeScript 7**
- **Three.js 0.187**（3D 方塊場景、程序化像素貼圖、`InstancedMesh`、動態光影）
- **Leaflet 1.9**（OpenStreetMap 真實地圖與 GPS 路線）
- **Web Audio API**（8-bit 輕量音效合成）

## 本機開發與建置

```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 型別檢查與正式建置
npm run build

# 預覽建置結果
npm run preview
```

## 部署至 GitHub Pages

專案已內建 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 自動部署流程（支援 `main` 與 `master` 分支）：

1. 將程式碼推送至 GitHub Repository。
2. 至 Repo 的 **Settings → Pages → Source** 選擇 **GitHub Actions**。
3. 推送後會自動建置 `dist/` 並發佈至 GitHub Pages。

## 目錄結構

```text
busan3d/
├── .github/workflows/deploy.yml   # GitHub Pages 自動部署
├── busan.png                      # 原始旅遊行程表截圖
├── DEVELOPMENT_PLAN.md            # 開發計畫與里程碑
├── index.html                     # 網頁入口
├── vite.config.ts                 # Vite 建置與 chunk 分割設定
└── src/
    ├── main.ts                    # 狀態協調、鍵盤控制與自動巡禮
    ├── style.css                  # Minecraft 像素風 HUD 與 RWD 樣式
    ├── vite-env.d.ts              # Vite 型別宣告
    ├── audio/
    │   └── sfx.ts                 # 8-bit 音效引擎（預設靜音）
    ├── data/
    │   └── itinerary.ts           # 5 日行程、3D 座標、真實 GPS 與附近美食
    ├── map/
    │   └── realMap.ts             # OpenStreetMap (Leaflet) 真實地圖控制器
    ├── ui/
    │   └── hud.ts                 # HUD、時間軸、圖鑑卡與 3D 投影對話氣泡
    └── voxel/
        ├── textures.ts            # 16×16 程序化像素貼圖與材質快取
        ├── islandBuilder.ts       # 5.0× 釜山方塊地圖與核心地標
        ├── busanDetails.ts        # 進階細節（車流、摩天輪、海鷗、燈塔等）
        ├── busanUltraDetails.ts   # InstancedMesh 高密度建築、森林、貨櫃港、礁岩
        ├── dogs.ts                # 肥肥柯基 & 白法鬥、飛機、電梯與纜車動畫
        ├── atmosphere.ts          # 動態晝夜光影、雲朵、星空與無人機燈光秀
        └── sceneManager.ts        # Three.js 場景、鏡頭與射線點擊偵測
```
