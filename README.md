# WaytoAGI · 2027 共创日历

365 幅日历作品、12 张月历和 377 张艺术家个人海报，支持按日期或署名探索、翻阅作品正反面、预览及保存个人海报。

现有线上站点：[WaytoAGI · 2027 共创日历](https://waytoagi-calendar-2027-art.da17020096791.chatgpt.site)。

## 四屏体验

从小羊长卷进入艺术家短片《向明天跑去》（共创作者｜王辉），再到作品画廊。在画廊上滑或点「3D 台历」，即可从当前日期开始翻阅。上下翻页，左右旋转，点作品查看正反面和个人海报。顶部「作品画廊」返回原来的日期。

## 本地运行

在仓库根目录启动本地 HTTP 服务。

    python -m http.server 8000 --directory dist

在浏览器打开 http://localhost:8000 。不需要安装依赖或 API 密钥。

## 目录

- dist/digital/ 包含 3D 台历、日期索引和制作模板，日历正反面和个人海报与画廊共用。

- dist/index.html：页面入口。
- dist/*.js、dist/*.css：静态网站交互及样式。
- dist/art/：日历原版正反面与月历等图片。
- dist/posters/daily/：365 张日历艺术家海报。
- dist/posters/monthly/：12 张月历艺术家海报。
- dist/gift/：礼盒介绍等页面使用的静态公开素材。

dist 与官网第 8 版发布目录一致，源提交为 c03a22f95a397af9d15894f124d6e2d9839e5a1a。仓库仅包含公开网页和说明。

## 素材

作品、品牌 Logo、创作者寄语和相关设计仍由原权利人保有各自权利；公开仓库不代表自动授予素材的其他用途许可。第三方组件许可见原文件（例如 dist/lucide-LICENSE.txt）。
