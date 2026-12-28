# YPF OS

Vue 3、TypeScript 和 Vite 构建的像素风个人桌面。所有应用都在浏览器内运行。设置和便签使用本地存储，换设备不会同步。

## 本地开发

推荐 Node.js 22.12 或更新版本。在项目根目录执行以下命令。

```sh
npm ci
npm run dev
```

用 `npm run build` 运行类型检查并生成静态目录 `dist/`。用 `npm run preview` 预览构建结果。

## 个性化

- 在 `src/apps/About.vue` 修改自我介绍，在 `src/system.ts` 修改 GitHub 主页及首次打开的便签内容。已保存的便签优先显示。
- 在 `public/meadow.png` 替换壁纸，色调由 `src/style.css` 控制。
- 在 `src/posts/` 添加 `YYYY-MM-DD-slug.md`。首行写一级标题，空一行后写摘要和正文。文章按文件名日期降序排列，链接形如 `#/post/2026-12-28-welcome`。发布后保留文件名可以保持链接有效。只放可信的 Markdown，渲染器允许 HTML。
- 工具在 `src/apps/Tools.vue` 的 tools 数组注册，并在 convert 中添加转换逻辑。游戏在 `src/apps/Games.vue` 注册独立组件，可参考 Snake.vue 在失去焦点时暂停。

## 添加独立应用

在 `src/apps/Hello.vue` 编写 Vue 组件，在 `src/system.ts` 的 apps 数组增加以下对象。

```ts
{
  id: 'hello',
  title: '你好',
  icon: 'mac',
  desktop: true,
  dock: false,
  width: 480,
  height: 360,
  component: defineAsyncComponent(() => import('./apps/Hello.vue')),
}
```

应用 ID 采用唯一的小写英文名。应用菜单、搜索和终端会自动识别。组件可以接收布尔属性 active，也可以通过 openApp(id) 打开其他应用。图标在 `src/icons.ts` 中用字符绘制，每行最多 20 格，共 20 行。应用较多时，建议把低频入口留在应用菜单中。

## 发布

仓库包含手动触发的 Pages 工作流。推送到 GitHub 后，在仓库 Settings → Pages 中选 GitHub Actions，然后在 Actions → Publish YPF OS 中选择 Run workflow。工作流发布 dist，不需要提交构建产物。原有的 CNAME 文件已随旧站移除。如要继续使用自定义域名，请检查仓库域名配置。

## 素材

原创像素壁纸由 AI 生成。像素时钟使用 Press Start 2P，界面线性图标来自 Lucide。
