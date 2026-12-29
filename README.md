# 夜幕獵人：都市防線

Vite + React + TypeScript + HTML5 Canvas 專案。

## 啟動

```bash
npm install
npm run dev
```

開啟終端機顯示的本機網址（預設 `http://localhost:5173`）。

## 正式建置

```bash
npm run build
npm run preview
```

## 主要檔案

- `src/config/hunters.ts`：16 位獵人、五級成長、武器／儀式／聖痕技能。
- `src/config/gameData.ts`：敵人、波次、無盡模式與 Roguelike 詞條。
- `src/graphics/pixelSprites.ts`：離屏 32×32 像素圖集與雙幀動畫。
- `src/engine/GameEngine.ts`：戰鬥、渲染、音效與技能引擎。
- `src/systems/gacha.ts`：召集、星級、重複角色與賞金轉換。
- `src/App.tsx`、`src/styles.css`：遊戲介面與樣式。

## 說明

像素圖集會為 `hunters.ts` 的 16 位獵人，以及 `gameData.ts` 中定義的全部 6 種敵人（含兩種 Boss）建立雙幀貼圖。所有繪製均停用影像平滑。
