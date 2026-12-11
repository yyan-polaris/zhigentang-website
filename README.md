# 知根堂 Zhigen Tang · Chinese Heritage Academy 官方网站

纯静态网站，托管在 GitHub Pages，域名 chineseheritageacademy.com（见 CNAME，请勿删除）。

| 页面 | 中文 | English |
| --- | --- | --- |
| 首页 Home | index.html | en/index.html |
| 关于我们 About | about.html | en/about.html |
| 课程体系 Programs | programs.html | en/programs.html |
| 课堂周报 Weekly Reports | weekly.html | en/weekly.html |
| 知根堂少年行 Heritage Tours | beyond.html | en/beyond.html |
| 教师团队 Teachers | teachers.html | en/teachers.html |
| AP 中文改版对比 AP Chinese | ap-chinese.html | en/ap-chinese.html |
| 招生信息 Admissions | admissions.html | en/admissions.html |
| 404 页面 | 404.html | |

- 每个中文页面都有对应的英文页面，右上角“中 / EN”在两者之间切换。修改中文内容时，请同步修改英文页面。
- 页眉导航和页脚在所有页面中相同；新增或改名页面时，请在每个页面里一起更新。
- 尚未就绪的内容（学生作品、家长原话、照片、一二年级周报、联系方式、咨询表单链接）在中文页面源码中以 `<!-- 待补充：… -->` 注释保留，内容就绪后取消注释即可。
- 图片都在 assets/ 文件夹。新增图片请先压缩（宽度不超过 1600px），并在 `<img>` 上写 width、height 和 `loading="lazy"`。
- 新增页面后，请同时加入 sitemap.xml。
- 修改后提交到 main 分支，一两分钟后网站自动更新。
- 设计预览（Design preview）：`assets/design-preview.js` 在右下角提供 5 项界面优化的开关。正式域名上默认不显示、不生效；在网址后加 `?design=1` 即可开启（`?design=0` 关闭）。确定采用后，把对应的 CSS 规则移入页面样式，再删除这两个文件和各页面 `<head>` 里的 `<script>` 引用。
