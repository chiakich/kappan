# kappan 網頁活版印刷套件

在網頁上重現鉛字印刷的質感。一份 CSS 加一段 SVG 濾鏡，選配逐字歪斜。

鉛字產生器：[kappan.chiaki.ch](https://kappan.chiaki.ch/)，可以存成 JPG、去背 PNG 或向量 SVG。原始碼在 [`demo/`](demo/)，在本機跑：

```
npm run build
npm run demo      # http://localhost:4173/demo/
```

## 快速上手

抓 [`dist/`](dist/) 裡的兩個檔案 `kappan.css` 與 `kappan-filters.svg` 貼上：

```html
<link rel="stylesheet" href="kappan.css">
<!-- kappan-filters.svg 的內容貼進 <body>，整頁一份。不可存成.svg，會讀不到濾鏡 -->

<div class="lp lp-paper">
  <p class="lp-sz-3">常世通信 第一號</p>
</div>
```

`.lp` 給顏色與字體，`.lp-paper` 給紙，字號 class 給字級。客製改 `.lp` 上的 CSS 變數就好，細節在 [dist/README.md](dist/README.md)。

想要逐字歪斜再多拿一個 `redact.js`。那件事非得由標記來做不可 —— CSS 碰不到單一字元，`::nth-letter()` 提了十幾年沒有任何瀏覽器實作。

## 接進專案

`kappan` 是一組純函式與 DOM API。`kappan/react` 是把結果掛成節點的套件工具。

```tsx
import { LetterpressStyles, LetterpressFilters, Redacted } from 'kappan/react'

const options = {
  typeFamily: "'I.Ming', 'Noto Serif TC', serif",
  punctFont: { family: 'lp-punct', src: '/fonts/lp-punct.woff2', weight: 600 },
}

<div className="lp lp-paper">
  <LetterpressStyles {...options} />
  <LetterpressFilters {...options} />
  <p className="sg lp-v lp-typed lp-sz-3">
    <Redacted text="千秋稻荷社 ███ 電子神道" />
  </p>
</div>
```

兩個元件要傳同一份 options，濾鏡的 id 與參數才對得上。不用框架的話 `mount(options)` 做一樣的事並回傳解除函式，`letterpressCss(options)` 則是回傳那份 CSS 字串，方便塞進既有的 style pipeline。

重新產 `dist/`：`npm install && npm run build`。

## 字號

class 同時決定字級與該用哪支濾鏡。這兩件事本來就綁在一起：噪點的週期是絕對長度，不會跟著字級放大，所以幾號字配哪支濾鏡是固定的。

漢字走號數制 `.lp-sz-0`（初號）到 `.lp-sz-6`（六號），西文走點制標準化之前的專名 `.lp-pica`、`.lp-brevier`、`.lp-canon` 之類。字級寫成 pt，樣式表裡的數字就是那顆鉛字的身號。完整對照表在 dist 的說明裡，程式裡可以從 `HAO_SIZES` / `LATIN_SIZES` 讀。

號數制其實是倍數制：二號正好是五號的兩倍、三號是六號的兩倍。美華書館的見本帖上，五號標 Small Pica、二號標 Double Small Pica，名字本身就在講這件事。

自己指定字級時用 `.lp-f-s` / `.lp-f-t` / `.lp-f-d` / `.lp-f-x` 挑濾鏡，`--lp-scale` 可以整體縮放而不破壞號數之間的比例。

## 調整

日常會動的只有三個 CSS 變數，都可以在任何子樹上覆蓋：`--texture` 紙紋濃度、`--lean` 逐字歪斜、`--weight` 逐字濃淡，各自設 0 就是關掉（也可以用 `.lp-flat` 與 `.lp-even` 兩個捷徑）。

濾鏡是 SVG 不是變數，所以改不動。附了兩套調好的，換 class 就能切：`.lp-clean` 是新字新墨，`.lp-inky` 是滾筒上墨太多、筆畫糊在一起。

要無段調整就用印刷的成因，不必碰濾鏡參數：

```js
letterpressCss({ filters: pressTuning({ ink: 1.6, absorbency: 2 }) })
```

`pressTuning({ ink, pressure, roughness, absorbency, wear, unevenness })` 六個都設 1 就是預設值：上墨量、壓力、紙面粗糙、紙的吸墨、字面磨損、字內墨量差異。舊寫法的 `paper` 還接受，等於同時給粗糙與吸墨。一個成因會同時牽動好幾道濾鏡，墨跟壓力是相乘的：墨多壓重才會溢，墨少壓重反而又細又清楚。真的要逐項調的話 `FilterTuning` 開放了每一支的參數，`FILTER_DEFAULTS` 可以讀出預設值當基準。

## 濾鏡差異

`-s` 內文小字、`-t` 一般行文、`-d` 標題（多圓角與壓痕）、`-x` 大字。

前三支靠挖掉像素做缺角，在內文級數看起來是斑駁；但噪點的週期不跟著字級放大，放到 60px 以上就變成整塊筆畫被剪掉，字會散掉。所以 `-x` 改成調墨的密度，低頻噪點乘進 alpha，筆畫結構完整保留，只是有的地方吃墨飽、有的地方虛，像印章蓋不勻。

每一支都是同樣的順序：紙面推歪、缺角（或砂眼）、缺塊、擠墨、濃淡、邊實中淡、壓痕。

胖瘦以微米計。`gain` 是墨從每側往外擠多少，四支同值，所以換字號不會突然變胖；小字在墨多時字腔先滿，是因為字小、同一圈墨佔的比例大。`filtersMarkup` 的第四個參數是像素密度，`mount()` 會自己帶螢幕的值，靜態檔用 2。

要在畫面上即時換濾鏡的話，每次都換一個 `idPrefix`，再把 `--lp-s/t/d/x` 指過去。Safari 只看到 `<filter>` 的內容變了並不會重畫。

這些數值是照活版轉印的一般原理與實印照片估的，不是量某一台機器得來的。真正的濃邊在內文級數不到一個像素，所以小字的差別主要在黑度與粗細，濃邊要看大字。

## class 一覽

- `.lp` 根容器，必須。`.lp-paper` 加上去就有紙，不需要任何額外元素。
- 字面 `.sg` 活字、`.tp` 西文、`.lbl` 小標籤、`.bar` 黑條（寬度吃 `--bar-w`）。
- 排版 `.lp-v` 直排、`.lp-rtl` 右起橫排、`.lp-cell` 直排格內置中、`.lp-typed` 吃 `--pitch` 當行高、`.lp-ruled` 與 `.lp-ruled-h` 稿紙格線。格線畫在字行之間，方向與書寫方向相反。
- 逐字 `.lp-ch`，由 `<Redacted>` 或 `redactedHtml()` 產生。連續的 `█` 會變成一根黑條。
- 質感疊層 `.lp-fibre` `.lp-expose` `.lp-grain` `.lp-dirt` `.lp-spine` 只在需要各層獨立擺位時才用（例如質感要延伸到容器之外），它們是 `position:absolute; inset:0`，父層得自己 `position:relative`。

## 幾個坑

濾鏡靠 `filter: url(#lp-t)` 指過去，而**指向不存在的濾鏡會讓元素整個不渲染**，不是靜默忽略。頁面若有 `<base href>` 會解析失敗，Shadow DOM 內也拿不到外部的 SVG。同一頁掛兩份要給不同的 `idPrefix`，樣式與濾鏡兩邊都要傳。不可用隨機值，SSR 兩邊需為同一組 id。

## 換字體

字型要自行設定：`typeFamily` 與 `latinFamily` 就是兩個字型堆字串，套件不綁任何一套字，也不幫你載字體檔。

### 從字書樣本起調

示範頁的「字書樣本」預設組對著一本黑白字書調，輪廓保留、墨量只有少量差異：

```js
const filters = pressTuning({
  ink: 1.1, pressure: 1, roughness: 0.7,
  absorbency: 1, wear: 0.65, unevenness: 1.15,
})
mount({ paper: '#fff', texture: 0.15, lean: 0.1, weight: 0.6, filters })
```

先在實際輸出字級下挑接近樣本的明體再調墨量，濾鏡改不了筆形。小字關 `round`、`gain` 四級同值、`displace` 在 0.3–0.7 之間；年代感不要靠大位移或大面積缺塊做。`?tune` 面板可調原始參數，主要控制旁有提示。

「字書樣本」對的是墨飽輪廓清晰的黑白字書。手上的參考若是印得較虛的舊字典（整頁偏灰、細筆畫斷成點、有的字只剩四成墨），成因要往反方向走 —— 欠墨、輕壓、字舊、沒坐平，示範頁的「舊字書」就是這組：

```js
pressTuning({ ink: 0.85, pressure: 0.9, roughness: 1.15, absorbency: 1.25, wear: 1.3, unevenness: 1.6 })
```

`chipAmount` 與 `pinAmount` 現在是缺墨的**深度**而不是面積比例，缺口位置固定、只變淡不整片消失；舊的自訂值外觀會變。缺塊也保留一點底墨，濃淡場改排在擠墨之後，`inkFloor` 不會再被抹平。淡斑是細碎的漏白，不是一片灰；`inkFloor` 是漏白處剩下的墨。`strength: 0` 輸出原字形，非零時圓角、墨緣與 fade 不受強度影響。

`dilate`、`bleed`、`contrast`、`threshold` 已經拿掉，改用 `gain`（微米）與 `feather`。它們以前一起決定胖瘦，墨一多就把模糊的外圈全推成實心。自訂過這四個欄位的要改寫，`pressTuning` 的用法不變。

### 小假名與注音的積墨

小字的窄縫與濁點要局部黏合時調 `small.pooling`，不必開 `round`：卷積把相鄰筆畫的墨相加後蓋回原字身，只填兩側都有墨的縫，外緣不變胖、也不削髮絲。0 關閉、0.5 是常用濃度、1 最強；小字與本文預設 0.25，標題關。`pressTuning` 會隨墨量與吸墨調整它。

```js
const filters = pressTuning({ ink: 1.1, roughness: 0.7 })
filters.small = { ...filters.small, pooling: 0.5 }
mount({ filters })
```

注音不會依字級自動換濾鏡，要自己掛小字級，且不要在外層已套濾鏡的情況下再過濾一次：

```html
<div class="lp">
  <ruby><span class="lp-f-t">銀</span><rt class="lp-f-s">ぎん</rt></ruby>
</div>
```

[`demo/kana.html`](demo/kana.html) 是 8／10／12px 假名與直排注音的積墨開關對照。
