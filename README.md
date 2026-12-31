# WaytoAGI · 2027 共创日历

365 幅日历作品、12 张月历和 377 张艺术家个人海报，支持按日期或署名探索、翻阅作品正反面、预览及保存个人海报。

现有线上站点：[WaytoAGI · 2027 共创日历](https://waytoagi-calendar-2027-art.da17020096791.chatgpt.site)。

## 本地运行

这是已发布网站 V5 的静态源码快照。从仓库根目录运行：

    python -m http.server 8000 --directory dist

在浏览器打开 http://localhost:8000 。不需要安装依赖或 API 密钥。

## 目录

- dist/index.html：页面入口。
- dist/*.js、dist/*.css：静态网站交互及样式。
- dist/art/：日历原版正反面与月历等图片。
- dist/posters/daily/：365 张日历艺术家海报。
- dist/posters/monthly/：12 张月历艺术家海报。
- dist/gift/：礼盒介绍等页面使用的静态公开素材。

该快照保留线上 V5 的实际公开网页文件，与原发布源提交 14e10d7b09baf3144a29147f219c4b29e625ffd5 一致。该版本未包含 ChatGPT Sites 专有托管配置或私有资料。

## 素材

作品、品牌 Logo、创作者寄语和相关设计仍由原权利人保有各自权利；公开仓库不代表自动授予素材的其他用途许可。第三方组件许可见原文件（例如 dist/lucide-LICENSE.txt）。
