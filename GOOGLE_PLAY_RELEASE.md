# 《數練速練 MathSprint》Google Play 上架操作手冊

> **套件名稱（Application ID）**：`io.github.mathiff.mathsprint`（永久固定，上架後不可更改）
> **開發者聯絡信箱**：`bikaihsu@gmail.com`
> **隱私權政策網址**：`https://mathiff.github.io/math-sprint/privacy.html`
> **帳號刪除說明網址**：`https://mathiff.github.io/math-sprint/delete-account.html`

---

## 一、程式碼與素材整備狀態（已內建完成）

- **公開合規頁**：`public/privacy.html`、`public/delete-account.html`（推送 `main` 即自動上線 GitHub Pages）。
- **App 內一鍵刪除帳號**：已於「帳號與雲端同步」彈窗最下方加入二次確認刪除流程（自動重新驗證 → 清除 Firestore 個人主檔、私密筆記與公開排行 → 刪除 Firebase Auth 帳號）。
- **Capacitor Android 封裝**：
  - 原生 Google 登入（`@capacitor-firebase/authentication`，`skipNativeAuth: true`，走 Google Credential Manager，避免 WebView 被 OAuth 阻擋）。
  - 原生觸覺震動（`@capacitor/haptics`）、深／亮色狀態列同步（`@capacitor/status-bar`）、Android 返回鍵依序關彈窗／回首頁（`@capacitor/app`）。
  - 原生環境自動略過 PWA Service Worker 註冊，全 10 冊題庫與學測資源離線內嵌。
- **高畫質圖示與商店素材**：
  - Android 全尺寸 Adaptive Icon 與深色啟動畫面已生成至 `android/app/src/main/res/`。
  - Google Play Console 商店圖片已生成至 `play-store-assets/`：
    - `play-store-assets/app-icon-512.png`（512×512 高解析度圖示）
    - `play-store-assets/feature-graphic-1024x500.png`（1024×500 置頂圖片）
- **GitHub Actions 雲端打包**：`.github/workflows/build-android.yml`（免安裝 Android Studio 即可在雲端編譯簽章版 `.aab` 與測試版 `.apk`）。

---

## 二、上架前必須完成的 4 個設定步驟（老師操作）

### 步驟 1：更新 Firebase Firestore 安全規則（開放本人刪除帳號資料）

1. 開啟 Firebase Console → 專案 `math-reaper` → **Firestore Database → Rules**。
2. 將本機 `firestore.rules` 完整內容貼上（**務必保留 `isTeacher()` 裡的 `'bikaihsu@gmail.com'`**）。
3. 確認 `users/{uid}` 與 `leaderboard_profiles/{uid}` 兩處皆已更新為：
   ```text
   allow delete: if isOwner(uid) || isTeacher();
   ```
4. 點擊 **發佈（Publish）**。

---

### 步驟 2：建立 Android 上傳金鑰（Upload Keystore）與取得 SHA-1

> 此金鑰請**永久備份在個人安全空間（例如私密雲端或加密硬碟）**，絕不可提交到 GitHub 公開儲存庫！

若 Windows 尚未安裝 `keytool`（JDK），可於 PowerShell 執行一行安裝輕量 OpenJDK 21（約 180 MB，免裝 Android Studio）：

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
```

重新開啟 PowerShell 後，建立金鑰並查詢 SHA-1（請妥善記下設定的密碼）：

```powershell
# 1. 建立上傳金鑰（請存於專案資料夾外的安全目錄，例如 C:\Keys\）
mkdir C:\Keys -Force
keytool -genkeypair -v -storetype PKCS12 `
  -keystore C:\Keys\mathsprint-upload.jks `
  -alias mathsprint-upload `
  -keyalg RSA -keysize 2048 -validity 10000

# 2. 查看憑證 SHA-1 與 SHA-256 指紋（步驟 3 要貼進 Firebase）
keytool -list -v -keystore C:\Keys\mathsprint-upload.jks -alias mathsprint-upload
```

---

### 步驟 3：在 Firebase Console 新增 Android 應用程式

1. 開啟 Firebase Console → 專案 `math-reaper` → **專案設定（齒輪圖示）→ 您的應用程式 → 新增應用程式 → Android**。
2. 填入：
   - **Android 套件名稱**：`io.github.mathiff.mathsprint`
   - **應用程式暱稱**：`數練速練 MathSprint Android`
   - **偵錯簽署憑證 SHA-1**：貼上步驟 2 查到的 **SHA-1**（可同時補上 SHA-256）。
3. 下載 `google-services.json`（**不要提交到 Git**，`.gitignore` 已自動排除）。
4. 確認 Firebase Console → **Authentication → Sign-in method → Google** 為啟用狀態。

> **⚠️ 上架後必補關鍵一步（防 Google 登入失效）**：
> 上傳第一版 `.aab` 到 Google Play Console 並啟用 **Play App Signing（Google Play 應用程式簽署）** 後，Google Play 會換用自己的正式簽署金鑰發佈給使用者。
> 請務必到 **Google Play Console → 測試及發布 → 設定 → 應用程式簽署（App signing）** 複製 **「應用程式簽署金鑰憑證（App signing key certificate）」的 SHA-1 與 SHA-256**，貼回 **Firebase Console → 專案設定 → Android App → 新增指紋**，否則從商店下載的正式版點擊 Google 登入將會失敗！

---

### 步驟 4：將 5 組 Android 機密存入 GitHub Secrets 並雲端打包 `.aab`

在 PowerShell 將 `google-services.json` 與 `.jks` 轉成 Base64（直接複製到剪貼簿）：

```powershell
# 複製 google-services.json 的 Base64
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\Keys\google-services.json")) | Set-Clipboard

# 複製上傳金鑰 .jks 的 Base64
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\Keys\mathsprint-upload.jks")) | Set-Clipboard
```

前往 GitHub Repo `mathiff/math-sprint` → **Settings → Secrets and variables → Actions → New repository secret**，新增以下 5 組 Secret：

| Secret 名稱 | 內容 |
| :--- | :--- |
| `ANDROID_GOOGLE_SERVICES_JSON_BASE64` | `google-services.json` 的 Base64 字串 |
| `ANDROID_KEYSTORE_BASE64` | `mathsprint-upload.jks` 的 Base64 字串 |
| `ANDROID_KEYSTORE_PASSWORD` | 建立金鑰時輸入的 Keystore 密碼 |
| `ANDROID_KEY_ALIAS` | `mathsprint-upload` |
| `ANDROID_KEY_PASSWORD` | Key 密碼（PKCS12 通常與 Keystore 密碼相同） |

設定完成後，前往 GitHub Repo → **Actions → Build Android App (AAB / APK) → Run workflow**：
- `build_type`：選 `release-aab`（正式上架包）或 `debug-apk`（實機安裝測試）
- `version_code`：初次填 `1`（往後每次更新遞增 `2`, `3`, ...）
- `version_name`：初次填 `1.0.0`
- 跑完約 3–5 分鐘，於頁面最下方 **Artifacts** 下載 `app-release.aab`！

---

## 三、Google Play Console 上架填表速查包

### 1. 開通開發者帳號
- 前往 [Google Play Console](https://play.google.com/console) 以**個人 Google 帳號**（`bikaihsu@gmail.com`）註冊**個人開發者帳號**（一次性費用 **US$25**，需上傳身分證件與地址驗證）。

### 2. 商店資訊文案（可直接複製貼上）

- **應用程式名稱（≤30 字）**：
  `數練速練 MathSprint — 高中數學速訓`
- **簡短說明（≤80 字）**：
  `108 課綱高中數學全 10 冊觀念背誦、閃卡記憶曲線與 800 題歷屆學測真題，免費無廣告、斷網離線刷題！`
- **完整說明**：
  ```text
  《數練速練 MathSprint》是一款專為臺灣高中生與自學者打造的免費公益數學觀念速訓工具，完整對齊 108 課綱全 10 冊（高一數學 1–2、高二數 A／數 B、高三選修數甲／數乙），所有定義、定理、公式與重點陷阱均以清晰標準數學語言原創整理。

  【核心學習功能】
  • 108 課綱全 10 冊觀念卡：內建公式遮罩背誦模式、關鍵前提條件與常見錯誤陷阱提示，手機隨時複習。
  • 科學記憶曲線（SRS）閃卡：單手左右滑動快速評分，自動排程「今日待練」複習清單與每日連勝打卡。
  • 多元速練測驗：支援單選、填充、是非題，提供限時挑戰、三命生存模式與跨冊學測／分科總複習組合。
  • 800 題歷屆學測真題（83–115 年）：觀念卡直連歷屆真題並附高清幾何圖形，實戰刷題一步到位。
  • 班級／全站排行榜與即時對戰：選用 Google 登入即可跨裝置同步學習紀錄，與同學進行 1v1、多人混戰或紅藍分隊即時速答。
  • 完整離線使用：免登入、斷網教室與通勤途中皆可流暢刷題，絕無任何廣告或付費解鎖項目。
  ```
- **類別**：教育（Education）
- **聯絡信箱**：`bikaihsu@gmail.com`
- **網站**：`https://mathiff.github.io/math-sprint/`
- **商店截圖**：請用手機或瀏覽器開發者工具（9:16 比例，例如 1080×1920）截取 4–6 張畫面：首頁儀表板、觀念卡遮罩背誦、閃卡快刷、限時測驗、學測真題室、排行榜／對戰大廳。

### 3. 應用程式內容（App Content）合規宣告對照表

| 表單項目 | 建議填寫內容 |
| :--- | :--- |
| **隱私權政策網址** | `https://mathiff.github.io/math-sprint/privacy.html` |
| **應用程式存取權** | 選擇「無須特殊存取權即可使用所有功能」（免登入即可使用完整離線學習；若需說明登入功能，可補充「支援選用 Google 帳號登入以啟用雲端同步與即時對戰」） |
| **廣告** | **否**，我的應用程式不含廣告 |
| **內容分級（IARC）** | 依實填寫（教育參考工具、無暴力／成人／賭博；含可選匿名排行榜與不雅暱稱過濾），預期取得「適合所有年齡（普遍級 / 3+）」 |
| **目標對象** | **13–15 歲、16–17 歲、18 歲以上**（高中生為主，**不要勾選 13 歲以下兒童**，以避免額外家庭政策審查負擔） |
| **新聞／政府／金融／健康** | 皆選「否」 |
| **資料安全性（Data Safety）** | 見下方逐項對照表 |

### 4. 資料安全性（Data Safety）逐項對照表

1. **您的應用程式是否會收集或分享任何必要的使用者資料類型？** → **是**（僅在選擇登入時收集）
2. **應用程式收集的所有使用者資料在傳輸過程中是否皆經過加密？** → **是**（Firebase HTTPS/TLS）
3. **您是否提供讓使用者要求刪除資料的方法？** → **是**
   - 支援在應用程式內建立帳號 → **是**（透過 OAuth Google 登入）
   - **刪除帳號網址**：`https://mathiff.github.io/math-sprint/delete-account.html`
4. **勾選的資料類型**（全部僅勾選「**已收集（Collected）**」，**絕不勾選「已分享（Shared）」**；用途勾選「**應用程式功能（App functionality）**」與「**帳號管理（Account management）**」；是否為選填收集 → **是，使用者可選擇是否提供**）：
   - **個人資訊 → 電子郵件地址（Email address）**：登入驗證與班級歸班
   - **個人資訊 → 使用者 ID（User IDs）**：Firebase UID、跨裝置同步與排行榜識別
   - **個人資訊 → 名稱（Name）**：自訂公開匿名暱稱／Google 顯示名稱
   - **應用程式活動 → 應用程式互動（App interactions）**：刷題作答統計、精熟進度、對戰戰績
   - **應用程式活動 → 其他使用者產生的內容（Other user-generated content）**：使用者自行撰寫的個人私密學習筆記

---

## 四、個人帳號必經：12 人 × 14 天封閉測試流程

Google Play 規定 2023 年 11 月後建立的個人開發者帳號，正式發佈前必須完成封閉測試：

1. 在 Play Console 建立 **封閉測試（Closed Testing）** 軌道，上傳簽章版 `app-release.aab`。
2. 招募至少 **12 位以上（建議找 15–18 位避免中途退出）** 使用 Android 手機的學生、同事或親友，將他們的 Google Play Email 加入測試人員名單（或建立 Google Groups 統一管理）。
3. 分享測試加入連結（Opt-in URL），請測試者安裝 App 並於 **連續 14 天**內保持加入狀態且偶爾開啟測試（勿提前退出測試或移除 App）。
4. 滿 14 天且測試看板顯示達標後，點擊 **申請正式版存取權（Apply for production）**，簡述收集到的測試回饋與修訂（例如驗證離線刷題、Google 登入與刪除帳號流程），核准後即可正式發佈至 Google Play 商店！
