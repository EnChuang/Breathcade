# Breathcade V0.2｜像素呼吸節奏練習

用呼吸控制節奏的直式像素遊戲。支援免操作跟練、三軌長按挑戰與三個動態背景。

<p align="center"><img src="preview-v02/world0.png" width="23%" alt="星雲漫遊"> <img src="preview-v02/world1.png" width="23%" alt="晨光越嶺"> <img src="preview-v02/world2.png" width="23%" alt="午夜公路"> <img src="preview-v02/worldplay.png" width="23%" alt="三軌遊戲"></p>

## 直接遊玩與打包

在 [Releases](https://github.com/EnChuang/Breathcade/releases) 下載 Breathcade.html，使用桌面 Chrome 或 Edge 開啟即可遊玩。網站版 Breathcade-web.zip 解壓後，把 index.html 和 assets 一起放在靜態網站的同一目錄。iPhone 請透過 Safari 開啟網站網址。

## Windows 啟動

開發環境使用 Node.js 24 和 npm。已有專案者在專案目錄直接從 npm ci 開始。

在 PowerShell 執行以下指令，使用 Chrome 或 Edge 開啟 Vite 印出的 Local 網址。

```powershell
git clone https://github.com/EnChuang/Breathcade.git
Set-Location Breathcade
npm ci
npm run dev
```

另一個 PowerShell 在同一目錄執行 `npm test` 檢查模擬時鐘與判定，`npm run build` 產生 dist，`npm run preview` 預覽成品。

要重新打包，在專案目錄執行 `npm run package`。此命令會重新建置並覆寫 release/Breathcade.html 與 release/Breathcade-web.zip。單檔版只支援目前的單一入口與內嵌素材。若新增外部音樂、分段載入或大型圖片，請同步更新 package-web.mjs 並測試離線載入。

## 玩法

首頁 → 開始遊戲 → 選關 → 自動跟練或長按挑戰 → 設定每拍長度、輪數與聲光 → 開始。點開始才會啟用 Web Audio，倒數三秒後進入第一段。

| 關卡 | 吸／停／吐／停（拍） | 預設輪數 |
|---|---|---:|
| 運動恢復 | 2／0／4／0 | 10 |
| 平穩呼吸 | 5／0／5／0 | 6 |
| 專注節奏 | 4／4／4／4 | 4 |
| 睡前放鬆 | 4／7／8／0 | 4 |

- 跟練只需看肺部與軌道。青藍吸氣、紫色停留、琥珀吐氣。保持舒適，停留可隨時跳過。
- 首頁或關卡設定點「背景」，用左右按鈕預覽星雲漫遊、晨光越嶺與午夜公路。「套用背景」會在本機記住選擇，返回則取消。開啟減少動態可固定背景。
- 挑戰在長條碰到六角形時按住，尾端雙線抵達時放開或滑向下一軌。滑鼠可按住拖動，鍵盤使用 ←／↓／→。段首、持續、放開各占 30、50、20 分。跳過的停留不列入平均。遊戲只記錄操作表現，沒有量測呼吸。
- Esc 或左上按鈕暫停。失焦、離開畫面或音訊中斷時暫停，回來需點繼續。暫停期間請自然呼吸。聲光設定和最近 30 場存在該瀏覽器的本機儲存空間。

## iPhone Safari

電腦和手機使用可互通的同一 Wi-Fi，Safari 開啟 Vite 的 Network 網址。請依當下網卡 IP 與連接埠調整。若無法連線，檢查私人網路防火牆及 Wi-Fi 裝置隔離。

真機檢查首次按開始出聲、三軌長按換軌、小螢幕與安全區、Safari 工具列、鎖屏及音訊中斷後續玩。桌面觸控模擬無法涵蓋 iOS 音訊與手勢行為。

## 程式與素材

- src/level.ts 定義節奏與四階段形變。src/game.ts 管理相對時間、音效排程與長按分數。src/audio.ts 合成提示音，src/input.ts 處理指標、鍵盤與背景切換。
- src/render.ts 合成畫面，src/graphics/worlds 管理三種動態背景。src/lungs.png 是遊戲使用的像素素材，Alpha 254 標記發光分枝，其餘實體用 255。
- src/main.ts 管理場景切換，src/ui 提供操作介面與瀏覽器本機儲存。