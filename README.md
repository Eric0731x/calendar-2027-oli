# WaytoAGI · 2027 共创日历

[逛官网](https://waytoagi-calendar-2027-art.da17020096791.chatgpt.site/) · [看作品画廊](https://waytoagi-calendar-2027-art.da17020096791.chatgpt.site/#roam/0304) · [翻 3D 台历](https://waytoagi-calendar-2027-art.da17020096791.chatgpt.site/#digital/0304)

365 幅日历作品、12 张月历和 377 张艺术家个人海报。欢迎一起改进网站的浏览、翻页与分享体验。

## 素材索引

[品牌标志](#品牌标志) · [小羊与主题](#小羊与主题) · [日历与个人海报](#日历与个人海报) · [短片与礼盒](#短片与礼盒) · [制作模板](#制作模板) · [二创与提交](#二创与提交)

点击文件名可查看原图。下文路径都从仓库根目录开始。在 `dist/index.html` 中引用同级文件时，省去 `dist/` 前缀。

**直接浏览素材库**　[品牌标志](dist/digital/data/) · [日历原图](dist/art/) · [个人海报](dist/posters/) · [礼盒与影片](dist/gift/) · [3D 月历](dist/digital/pages/) · [制作模板](dist/digital/template/)

### 品牌标志

**做新页面时，浅底用黑字版，深底用白字版。** 下方预览跟随 GitHub 的明暗主题切换。黑字版位于 `dist/`，白字版位于 `dist/digital/data/`。请按页面底色选文件。

| 品牌 | 预览 | 浅底用黑字版 | 深底用白字版 |
| --- | --- | --- | --- |
| **WaytoAGI** | <picture><source media="(prefers-color-scheme: dark)" srcset="dist/digital/data/waytoagi-white.png"><img src="dist/logo4.png" width="150" alt="WaytoAGI 彩虹图标与英文标志"></picture> | [logo4.png](dist/logo4.png) · 700 × 140 | [waytoagi-white.png](dist/digital/data/waytoagi-white.png) · 1003 × 201 |
| **共创日历** | <picture><source media="(prefers-color-scheme: dark)" srcset="dist/digital/data/calendar-white.png"><img src="dist/logo5.png" width="120" alt="共创日历中文标志"></picture> | [logo5.png](dist/logo5.png) · 184 × 46 | [calendar-white.png](dist/digital/data/calendar-white.png) · 533 × 134 |

- **两枚标志并排时**，沿用首页的顺序，左侧 WaytoAGI，右侧共创日历，中间用细竖线分隔。保持原始比例、彩虹配色和完整文字。可直接复用 [首页标记](dist/index.html) 与 [长卷样式](dist/reel.css) 中的 `.reel-mark`。
- **制作高清日历正面时**，用 [calendar-front-logo.png](dist/digital/template/calendar-front-logo.png)（2172 × 724，自带留白），避免放大导航栏的小图。
- **在 3D 台历里改样式时**，[waytoagi.png](dist/digital/data/waytoagi.png) 与 [logo4.png](dist/logo4.png) 完全相同，[calendar.png](dist/digital/data/calendar.png) 与 [logo5.png](dist/logo5.png) 完全相同。保留现有路径即可。
- [brand.png](dist/brand.png) 是带白底的 WaytoAGI 标志。[mark.svg](dist/mark.svg) 是浏览器标签页的红色日历图标。页面联名展示请用上表中的完整标志。

<details>
<summary>复制浅色背景的双标志示例</summary>

以下代码适用于 `dist/index.html` 同级页面，配合现有 `reel.css` 使用。深色背景下，将两张图分别替换为 `digital/data/waytoagi-white.png` 和 `digital/data/calendar-white.png`，并调亮分隔线。

```html
<div class="reel-mark">
  <img src="logo4.png" alt="WaytoAGI">
  <b aria-hidden="true"></b>
  <img src="logo5.png" alt="共创日历">
</div>
```

</details>

### 小羊与主题

| 想用的素材 | 原文件 | 官网用法 |
| --- | --- | --- |
| 领跑的大羊 | [leader.png](dist/leader.png) | 首页长卷和寄语信落款，直接使用透明底原图 |
| 跟跑的小羊 | [小羊 1](dist/lamb-0.svg) · [小羊 2](dist/lamb-1.svg) · [小羊 3](dist/lamb-2.svg) · [小羊 4](dist/lamb-3.svg) | 四个独立图形，位置和运动见 [reel.js](dist/reel.js) |
| 羊群与年历 | [羊群图](dist/flock.webp) · [完整年历](dist/gift/year.webp) | 单独摆放小羊时，优先用上一行的 SVG |
| 彩绘主视觉 | [painting.jpg](dist/painting.jpg) | 「共绘时光」主题。完整展示时保留画面边缘 |
| 红色封面 | [cover.webp](dist/cover.webp) | 「新年红」主题预览 |
| 随画而动 | [画廊样式](dist/chapters.css) · [3D 氛围图](dist/digital/ambient/) | 画廊默认用当天日历背面虚化铺底。3D 台历另有配套氛围图 |

### 日历与个人海报

按日期找素材时，月和日各占两位。以 **3 月 4 日** 和 **3 月月历** 为例。

| 用途 | 日历 · 0304 | 月历 · 画廊 0300 / 台历 m03 |
| --- | --- | --- |
| 方形作品缩略图 | [0304.webp](dist/art/0304.webp) | [0300.webp](dist/art/0300.webp) |
| 画廊正面 | [0304f.webp](dist/art/0304f.webp) | [0300f.webp](dist/art/0300f.webp) |
| 画廊背面 | [0304b.webp](dist/art/0304b.webp) | 月历无背面 |
| 3D 台历正面 | 与画廊共用 | [month-03.jpg](dist/digital/pages/month-03.jpg) |
| 个人海报 | [2027-03-04.jpg](dist/posters/daily/03/2027-03-04.jpg) | [2027-03.jpg](dist/posters/monthly/2027-03.jpg) |

**批量取图时优先查索引**，避免按作者姓名拼路径。日历和海报都保留原始比例，缩略图用于列表，正反面原图用于详情和分享。

| 索引 | 可以查到什么 |
| --- | --- |
| [works.js](dist/works.js) · [meta.js](dist/meta.js) | 日期、署名、寄语及作者提供的联系信息 |
| [posters.js](dist/posters.js) | 从画廊日期键找到 [365 张日历海报](dist/posters/daily/) 和 [12 张月历海报](dist/posters/monthly/) |
| [birthdays.js](dist/birthdays.js) · [头像库](dist/digital/art/avatars/) | 生日彩蛋日期、艺术家头像及生日帽版本 |
| [calendar.json](dist/digital/data/calendar.json) | 3D 台历全部 377 页。按 `key` 找到 `front`、`back`、`poster`、`avatar` 和 `ambientArt`。图片路径相对于 `dist/digital/index.html`，月历的 `back` 为 `null` |

### 短片与礼盒

**艺术家共创短片《向明天跑去》**　共创作者｜王辉

[视频](dist/tomorrow.mp4) · [封面](dist/tomorrow.webp) · [手写片名](dist/tomorrow-title.jpg)。展示短片时请保留片名和作者署名。

| 素材 | 文件 |
| --- | --- |
| 礼盒全览与六个组件 | [全览](dist/gift/9.jpg) · [天地盖礼盒](dist/gift/10.jpg) · [日历本体](dist/gift/13.jpg) · [透明支架](dist/gift/12.jpg) · [A3 年历](dist/gift/14.jpg) · [冰箱贴](dist/gift/15.jpg) · [寄语信](dist/gift/16.jpg) |
| 寄语信 | [封面](dist/gift/letter0.webp) · [内文](dist/gift/letter1.webp) · [原图](dist/gift/letter.png) |
| 礼盒影片 | [年历展开](dist/gift/1.mp4) · [日历翻阅](dist/gift/2.mp4) · [礼盒展示](dist/gift/3.mp4) · [2027 共创日历](dist/gift/4.mp4) |
| 影片封面 | [年历](dist/gift/film1.jpg) · [日历](dist/gift/film2.jpg) · [礼盒](dist/gift/film3.jpg) · [2027 共创日历](dist/gift/film4.jpg) |

### 制作模板

做定制日历时，可直接复用 [模板目录](dist/digital/template/) 和 [绘制逻辑](dist/digital/calendar-template.js)。下表列出主站 `dist/` 和 3D 台历 `dist/digital/template/` 中用途相同的文件，方便对照旧文件名。

| 元素 | 主站 | 3D 台历 |
| --- | --- | --- |
| 正面共创日历标志 | [imgImage2.png](dist/imgImage2.png) | [calendar-front-logo.png](dist/digital/template/calendar-front-logo.png) |
| 背面 WaytoAGI 彩虹图形 | [imgGroup1.svg](dist/imgGroup1.svg) | [logo-icon.svg](dist/digital/template/logo-icon.svg) |
| 彩虹图形蒙版 | [imgGroup.svg](dist/imgGroup.svg) | [logo-mask.svg](dist/digital/template/logo-mask.svg) |
| WaytoAGI 英文字标 | [imgVector.svg](dist/imgVector.svg) | [logo-type.svg](dist/digital/template/logo-type.svg) |
| 上、下光晕 | [上](dist/imgEllipse2.svg) · [下](dist/imgEllipse1.svg) | [上](dist/digital/template/top-halo.svg) · [下](dist/digital/template/bottom-halo.svg) |

彩虹图形需要先套蒙版，再与英文字标组合。单独拿 `logo-icon.svg` 当完整 Logo 会露出多余圆环。常规页面直接用[品牌标志](#品牌标志)里的 PNG。

其他模板素材有 [2027 日期数据](dist/digital/template/dates-2027-figma.json)、[生日帽](dist/digital/template/birthday-hat.png)、[示例作品](dist/img140140Mm.png) 和 [示例头像](dist/img11.png)。

## 四屏体验

从小羊长卷进入艺术家短片《向明天跑去》（共创作者｜王辉），再到作品画廊。在画廊上滑或点「3D 台历」，即可从当前日期开始翻阅。上下翻页，左右旋转，点作品查看正反面和个人海报。顶部「作品画廊」返回原来的日期。

## 二创与提交

1. Fork 本仓库，Clone 自己的副本，新建一个分支。
2. 在仓库根目录启动本地 HTTP 服务。

   ```sh
   python -m http.server 8000 --directory dist
   ```

3. 打开 [本地预览](http://localhost:8000/)，检查手机和桌面布局。改过素材时，核对品牌、底色、日期与作者署名。网页运行无需安装前端依赖或填写 API 密钥。
4. Commit 后 Push 到自己的仓库，向原仓库的 `main` 发起 Pull Request。附上改动说明和前后截图，方便大家一起看效果。

dist 与官网第 8 版发布目录一致，源提交为 c03a22f95a397af9d15894f124d6e2d9839e5a1a。仓库仅包含公开网页和说明。

## 素材使用与许可

作品、品牌 Logo、创作者寄语和相关设计的权利归各自权利人所有。仓库公开不代表素材已获其他用途的授权。

第三方素材许可见 [Lucide](dist/lucide-LICENSE.txt)、[Barlow Condensed](dist/digital/fonts/LICENSE.txt)、[Inter](dist/digital/template/Inter-OFL.txt)、[Noto Sans SC](dist/digital/template/NotoSansSC-OFL.txt) 和 [Noto Serif SC](dist/digital/template/NotoSerifSC-OFL.txt)。
