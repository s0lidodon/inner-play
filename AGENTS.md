# 游戏封面规则

- 所有新增游戏必须同时下载对应的官方封面，保存为 `public/images/covers/<游戏 ID>.jpg`，随站点一起部署。
- 游戏图鉴中的所有游戏卡片（包括以后新增的游戏）、游戏详情页与推荐报告必须显示该游戏对应的官方封面，统一使用 `GameCover`；不得用通用风景或意境插画代替图鉴或详情页封面。
- 页面与报告统一通过 `src/lib/game-cover.ts` 读取本地封面，不得改为运行时请求外部图片服务，也不得增加外部图片回退。
- 下载后验证图片可正常解码，且内容与游戏对应；下载失败时明确报告，不能将缺少封面的游戏添加视为已完成。
- 保留封面加载失败的占位提示，以及报告继续生成的兜底处理。
- 新增游戏后运行 `npm test` 和 `npm run build`，并确认对应封面已包含在 `dist/images/covers/` 中。

# GitHub Pages 发布

- 本地项目根目录已连接 `https://github.com/s0lidodon/inner-play.git`，发布分支为 `main`。
- 优先通过 Git 和项目内 GitHub CLI `.tools/gh/bin/gh.exe` 发布、查询 Actions 与读取日志，无需浏览器操作；GitHub 连接器也可用于查询部署状态。
- 用户要求发布时，先运行 `npm test` 与 `npm run build`，仅显式暂存本次需要发布的源码、配置和官方封面；不得使用 `git add .`，不得提交 `dist/`、`node_modules/`、`.tools/` 或其他生成文件。
- 推送 `main` 会触发 `.github/workflows/pages.yml`。按本次提交 SHA 查询对应运行，确认部署成功后再报告上线；失败时读取日志。
- 不得以强制推送覆盖远程历史；遇到远程更新，先检查并整合。
