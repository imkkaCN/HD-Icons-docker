# IMKKA 图标库

![机器人K](hd-icons/static/assets/robot-k.png)

高清仪表盘图标库，给 Sun-Panel 等导航面板复制图标链接用。基于 [xushier/HD-Icons-docker](https://github.com/xushier/HD-Icons-docker)（MIT）二次开发，图标数据来自 [xushier/HD-Icons](https://github.com/xushier/HD-Icons)，容器每天自动拉取新图标并补生成缩略图。

在线：https://icon.imkka.cn ｜ 博客：https://imkka.cn ｜ 主页：https://hexkk.com

## 二次开发改动

- IMKKA 品牌 UI：小机器人 K、紫色主题、暗/亮模式、移动端适配
- 去掉 Tailwind / FontAwesome / ClipboardJS 三个 CDN，纯原生 CSS/JS，国内加载快
- 输入即搜、单击复制链接、预览大图、拖拽上传
- 修复原版不读 `TITLE` 环境变量、只读小写 `all_proxy` 两个 bug
- 拉到新图标后自动补缩略图，不用重启容器

## 部署

```yaml
services:
  hd-icons:
    image: ghcr.io/imkkacn/hd-icons-docker:latest
    container_name: HD-Icons
    restart: unless-stopped
    ports:
      - "50560:5000"
    volumes:
      - ./icons:/app/icons
    environment:
      - TITLE=IMKKA图标库
      # 国内拉图标数据需要代理时填（大小写都认）
      # - ALL_PROXY=http://user:pass@192.168.9.254:7893
```

镜像由 GitHub Actions 在 `imkka` 分支 push 时自动构建到 GHCR，重新部署即拉新版。

## 注意

本仓库的二次开发在 **`imkka` 分支**（默认分支）。不要点 GitHub 的「Sync fork」同步上游到 imkka 分支，会覆盖改动；上游更新手动 cherry-pick。

## 致谢与许可

原项目 [HD-Icons-docker](https://github.com/xushier/HD-Icons-docker) 与图标数据 [HD-Icons](https://github.com/xushier/HD-Icons) 作者 xushier，MIT 许可，版权归原作者。图标版权归各品牌方。
