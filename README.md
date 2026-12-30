## Personal Blog

一个使用 [Hugo](https://gohugo.io/) 和改造版 [Pehtheme](https://github.com/fauzanmy/pehtheme-hugo) 主题，部署在 [Tencent Cloud EdgeOne Pages](https://edgeone.cloud.tencent.com/) 的纯静态个人博客网站。

主题已本地化，基于 [Pehtheme 28d1385](https://github.com/fauzanmy/pehtheme-hugo/tree/28d138580ffc749353ccd753ffe63b2ca11a0d10)，保留[原始 MIT 许可证](LICENSE.pehtheme)。

## 写文章

在项目根目录运行以下命令，将 my-post 换成文章的网址标识。

```powershell
hugo new content posts/my-post/index.md
hugo server -D
```

在 `content/posts/my-post/` 里编辑 `index.md`。放入一张 `cover.webp` 作为封面即可，也支持 jpg、jpeg、png、gif 和 svg。要指定其他文件名或外链，可在 YAML 头部设置 `image`。没有封面时可留空。

正文图片和文章放在同一目录，用 `![图片描述](01.webp)` 引用。发布前把 `draft` 改为 `false`，检查文章日期，并一起提交文章和图片。草稿仍会写入 Git 历史。

## 构建

EdgeOne Pages 使用 Hugo 0.147.5 执行 `hugo --minify`，输出到 `public/`。标准版保留 WebP 原图，Extended 版会生成缩略图。构建无需拉取主题子模块。

修改 Tailwind 样式或添加新的工具类时，运行 `npm ci` 和 `npm run build:css`，一并提交生成的 `assets/css/main.css`。
