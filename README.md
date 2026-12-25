# 鼻寶與七座原罪塔

像素風三人隊伍回合制遊戲。鼻寶、小絮與阿灶挑戰三座原罪塔，經歷小怪戰和六隻獨立 Boss 的九場戰鬥。

## 啟動遊戲

下載「鼻寶與七座原罪塔.html」，在電腦上雙擊，以瀏覽器開啟即可離線遊玩。

開發版本可直接開啟 index.html，並保留 audio.js、game.js、ui.js、style.css 與 assets 資料夾。

## 操作

| 操作 | 按鍵 |
| --- | --- |
| 切換目標 | 點選怪物或左右方向鍵 |
| 普攻 | Q |
| 戰技 | E |
| 防禦 | R |
| 終結技 | 1、2、3 |
| 追擊與劇情互動 | F |
| 蓄能或承受爆炸 | G |
| 暫停 | Esc |

介面提供滑鼠與觸控按鈕。擊破敵方韌性可取消蓄力，並選擇追擊或全隊蓄能。關卡進度儲存在目前瀏覽器。

## 專案內容

- index.html 與 style.css 提供歡迎標題畫面、如何遊玩說明、戰場及操作介面；favicon 取自鼻寶的像素圖（assets/favicon.png）。
- game.js 處理角色、敵人、回合與劇情。
- ui.js 處理目標選取、傷害預覽及選單。
- audio.js 提供離線合成音效。
- logger.js 收集瀏覽器錯誤與遊戲流程事件，送到 /api/log。
- api/log.js 是 Vercel Function，把每筆上報印成一行日誌。
- build.py 重新打包單檔版（`python build.py`）。
- assets 存放像素角色、怪物與背景。
- 鼻寶與七座原罪塔.html 內嵌遊戲程式、圖片與音效，可獨立分享。

## 客戶端日誌

Vercel 部署版會由 logger.js 攔截 JS 錯誤、Promise 拒絕、資源載入失敗，以及 battle_start、battle_win、battle_lose、battle_phase、tower_clear、game_clear 等流程事件，批次 POST 到 /api/log。在 Vercel 專案的 Logs 頁面搜尋 `bibo-log` 即可看到，每行帶 session id（分頁層級，重新整理不變）、時間、事件與裝置資訊。單檔版以 file:// 離線開啟時不會上報。

角色與場景圖片由 ImageGen 製作，Boss 造型依使用者提供的怪物素材改編。
