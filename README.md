# YPF OS

Vue 3、TypeScript 和 Vite 构建的像素风个人桌面。所有应用都在浏览器内运行。设置和便签使用本地存储，换设备不会同步。

## 从哪里开始

- 想随便逛逛，先去[抽一张车票](https://githubypf.github.io/#/app/treasure/tickets)。选放松、探索或创作，点右边的票根看看邻座是谁。每五张有一张彩虹特别票。
- 在[旅行足迹](https://githubypf.github.io/#/app/treasure/records)看猫狗亲密度和各项收集进度，点击一项就能接着玩。
- 右键桌面或打开设置，进入[风景时钟](https://githubypf.github.io/#/app/scenery)。时钟记住上次选择的风景，点「设为壁纸」可同步到桌面。选「花田」或「海湾」固定风景，选「昼夜」让天色随本地时间变化，每天 06:00 切换到花田，18:00 切换到海湾。左上角显示当前模式和下次切换时间。点伙伴和它聊天，按 Esc 或点右上角退出。

## 桌面操作

- 电脑右键桌面空白处、应用图标、程序坞或文章列表，手机长按约半秒。按 Esc 关闭菜单，方向键和 Enter 可选择菜单项。按住 Shift 右键可使用原生菜单。
- 从空白处拖动框选，或按 Ctrl / ⌘ 多选。拖动图标松开时会吸附网格。在桌面新建文件夹后，可勾选需要的应用。文件夹只包含快捷方式。
- 在「应用 → 整理桌面」勾选想显示的快捷方式，或右键单个应用选择「显示在桌面」。没勾选的应用仍能从菜单和搜索打开。右键桌面 → 查看 → 恢复默认布局可以重置图标、程序坞和便签位置，不会删除便签和文件夹。
- 按 Ctrl / ⌘ + K 或点击放大镜，同时搜索应用、工具、文章标题和正文。多个关键词用空格隔开，用方向键选择后按回车打开。未输入关键词时，星标工具排在最前。
- 双击标题栏切换最大化，拖到左右屏幕边缘松开可分屏。按住 Alt 再按数字 1 左侧的反引号键切换窗口，松开 Alt 确认。也可以点顶栏的窗口数量。
- 点击大时钟切换 12 / 24 小时制。拖动便签上边缘可移动，点击爱心换色。在便签应用内能管理所有便签。
- 在设置中上传本地壁纸。图片保存在 IndexedDB，布局、便签和文章收藏保存在 localStorage。数据仅在同一浏览器的同一站点下可用，清理站点数据会清除这些内容。

## 桌面扩展

- 小猫和小狗可以拖动，单击摸头，双击陪它玩球。鼠标悬停可以摸摸、喂食或让它打盹。右键或手机长按还能改名、换毛色和换伙伴。隐藏后可在设置中重新显示。
- 桌面闲置时伙伴会自己打盹，靠近就醒。手动点「打个盹」后，鼠标经过也能安心睡，点一下就能叫醒。关闭动效或启用系统的减少动态效果时，动作会显示为静态姿势。
- [音乐播放器](https://githubypf.github.io/#/app/music) 在独立的本地页面内加载 Webamp，选择自己的音频文件即可播放。最小化后可继续播放，关闭或刷新后需要重新选择文件。
- [照片像素化](https://githubypf.github.io/#/app/studio/pixel)支持 PNG、JPEG 和 WebP。最长边 1920 像素，转换结果可下载或设为桌面壁纸。
- [GitHub 热榜](https://githubypf.github.io/#/app/trending) 使用 [GitHubTrendingRSS](https://github.com/mshibanami/GitHubTrendingRSS) 的公开订阅。榜单更新取决于上游，热榜收藏只保存在当前浏览器。

### 开源许可

以下组件的许可声明随站点发布在 `public/licenses/`。

- [PixelPets](https://github.com/JOhnsonKC201/pixelpets/blob/59571d4e8b66c726941c31640c2d752181f3c628/site/cat-sprite.js) 的猫咪网格和毛色模块，改为 ES 模块导出，本项目另写交互和动画。见 pet.txt。
- [Pixelit](https://github.com/giventofly/pixelit/blob/e19053e01ea07247cd2a3aa797572b7277f60f43/dist/pixelit.js) 的调色板转换，添加 ES 模块导出。见 pixelit.txt。
- [Webamp](https://github.com/captbaritone/webamp) 通过 npm 引入，独立构建入口为 player.html。见 webamp.txt。
- [uqr](https://github.com/unjs/uqr) 生成二维码，[jsQR](https://github.com/cozmo/jsQR) 在 Web Worker 内识别图片。见 uqr.txt 和 jsqr.txt。
- [pdf-lib](https://github.com/Hopding/pdf-lib) 在导出时打包 PDF 页面。见 pdf-lib.txt。
- [Tesseract.js](https://github.com/naptha/tesseract.js) 负责图片识字。Vite 从 npm 依赖中复制 Worker、WASM 和中英文语言包到 `ocr-v7/`，无需单独部署模型服务。见 tesseract.txt。

## 留言簿

[打开留言簿](https://githubypf.github.io/#/app/guestbook) 可匿名发布、阅读、搜索、编辑和删除留言。昵称可以重复，留言公开。每个浏览器首次发布时会生成一个随机凭据，数据库只保存它的摘要。换设备或清除站点数据后无法再以原访客身份操作，请勿复制或分享本站的浏览器存储内容。站长可在 Supabase Table Editor 的 public.guestbook_entries 表中管理留言。

数据库脚本位于 `supabase/migrations/`，当前项目已应用。前端 `src/guestbook.ts` 仅使用可公开的 publishable key。禁止把 service_role、secret key 或数据库密码写入前端。访客仅通过 guestbook_list 和 guestbook_write 两个 RPC 访问，按 12 条分页。所有文本均以纯文本展示。发帖有基础频率限制，未设置验证码和内容审核。若需要迁移到新的 Supabase 项目，请先应用迁移，再替换项目 URL 和 publishable key。

## 阅读与日历

- [文章书架](https://githubypf.github.io/#/app/blog)可以全文搜索、收藏或随机翻阅，记录上次的阅读进度和字号。书架沿用旧版文章收藏。
- 点击桌面时钟下方的日期或便签里的日历按钮，打开[心情日历](https://githubypf.github.io/#/app/journal)。每天可以选一张贴纸，写 120 字的日记，也能补记或删除。记录仅保存在当前浏览器，没有上传或分享功能。
- 用[纪念日](https://githubypf.github.io/#/app/dates)记录重要日子，查看倒数或已过天数，可将一项置顶到桌面时钟下方，也能导出 PNG 纪念卡。日期按本地日历计算，每年重复的 2 月 29 日在平年按 2 月 28 日计算。记录仅保存在当前浏览器。

## 专注和创作

在[工具箱](https://githubypf.github.io/#/app/tools)点星星可把常用工具排到前面。可以按分类筛选，再输入关键词。只有一个搜索结果时按回车打开。星标只保存在当前浏览器。以下工具在切换时会保留编辑内容，关闭工具箱或刷新前请先导出。

- [照片拼贴](https://githubypf.github.io/#/app/tools/collage)支持最多 12 张图片，可以在[我的相册](https://githubypf.github.io/#/app/photos)里点「拼贴」按顺序选图，也能从本机添加。默认保留完整画面，两列和三列还可勾选「裁成等大格子」。可以调整顺序、留白和底色，添加题字与邮戳，再导出 PNG。
- [图片识字](https://githubypf.github.io/#/app/tools/ocr)支持拖入图片或粘贴截图，拖动可选取识别范围。开始识别时才会从本站加载引擎和所选语言包。图片在浏览器里处理，结果可校对、下载 TXT 或做成文字卡片。
- [经典画图](https://githubypf.github.io/#/app/tools/paint)可以在空白画布上绘制，也能给照片或截图加箭头、形状和文字。导入时会将长边超过 2048 像素的图片等比缩小，作品可导出为 PNG。
- [PDF 制作](https://githubypf.github.io/#/app/tools/pdf)支持图文信笺和多图合册，最多 18 张图片。合册按每张图片的方向自动选择横竖版。导出的 A4 页面以图片保存，文字无法选中或搜索。
- [流程图](https://githubypf.github.io/#/app/tools/flow)使用站内简化语法。用 `出发 -> 到达` 画路径，用 `小店 --> 顾客: 请来取咖啡` 画时序图中的回复。两个模式分别保留输入，可以导出 SVG 或 PNG。
- [代码实验室](https://githubypf.github.io/#/app/tools/lab)提供 HTML、CSS、JavaScript 编辑区和独立预览框。按 Ctrl / ⌘ + Enter 运行，切换工具或最小化后停止预览。只运行自己信任的代码。示例和导出的 HTML 适合无需外部脚本、样式或图片的小页面。

- [今日清单](https://githubypf.github.io/#/app/tasks)可以按日期安排任务，标重点、改期、完成和撤销删除。桌面图标显示当天待办数。每项最多 40 字，点计时器按钮可带进专注小屋。任务存在当前浏览器，删除后的撤销仅在关闭清单窗口前有效。
- [思维导图](https://githubypf.github.io/#/app/tools/mind)把 Markdown 标题和缩进列表变成导图，可以打开本机 Markdown 或 TXT 文件、折叠分支和拖动缩放。PNG 和 SVG 导出当前展开的分支，MD 保留完整的可编辑大纲。预览上限为 3 万字符、400 个节点。
- [文字卡片](https://githubypf.github.io/#/app/tools/card)可以写自己的句子，也可以在文章正文里选中文字，点顶部的引号做成卡片。没有选中文字时使用文章首段。可换背景、署名、日期、比例，长文分页后逐张下载。
- [二维码](https://githubypf.github.io/#/app/tools/qr)可将网址或文字导出为 PNG 或 SVG，也能从截图读码。文章的二维码按钮会填入当前文章地址。识别时可粘贴截图、拖入或选择图片，结果只显示文字。上述工具在浏览器内处理内容，刷新前请下载需要保留的作品。
- [专注小屋](https://githubypf.github.io/#/app/focus)可以设定任务、专注时长和休息时长，计时中点顶栏倒计时返回。10 秒试用不计入每日统计。
- [像素手绘](https://githubypf.github.io/#/app/studio/draw)提供 16 × 16 和 32 × 32 画布、填色、取色、撤销和透明 PNG 下载。两种尺寸分别在浏览器中自动保存。
- [拼豆图纸](https://githubypf.github.io/#/app/studio/beads)可直接接收手绘作品，也能从本机选图。调整格数和颜色上限，点色卡定位，导出带编号、颜色和数量的 A4 比例 PNG。色值仅供选色参考。
- [拍立得](https://githubypf.github.io/#/app/studio/frame)提供相纸、贴纸、题字与日期，照片能拖动、旋转、缩放。成品为 1200 × 1440 像素 PNG。
- [图片压缩](https://githubypf.github.io/#/app/studio/compress)可限制长边、调整质量、拖动滑块对比效果，导出 WebP 或 JPG。像素工坊里导入的照片仅在本机处理，关闭窗口前请先下载成品。
- 工具箱新增[决定转盘](https://githubypf.github.io/#/app/tools/wheel)、[文本对比](https://githubypf.github.io/#/app/tools/compare)和[配色灵感](https://githubypf.github.io/#/app/tools/swatches)，也可以从桌面搜索直达。

## 游戏中心

- [山湖游园会](https://githubypf.github.io/#/app/games)有三个挑战。每项赢一次，可在萌宠衣柜解锁小蛙发夹。点游戏右上方的链接图标可以把游戏入口分享给朋友。
  - [纸船漂流](https://githubypf.github.io/#/app/games/sail)可以点按河面、拖动或按左右键换道。沿星星的路线穿过 18 段河道，按空格暂停。
  - [小狗送信](https://githubypf.github.io/#/app/games/parcel)有 8 关，用方向键或屏幕按钮把邮包推到投递点。走错可以撤销，进度保存在当前浏览器。
  - [荷塘跳跳](https://githubypf.github.io/#/app/games/pond)按住按钮或空格蓄力，指针进绿区松开。跳过 5 片荷叶就能拿到奖章。
- 到[山湖夜市](https://githubypf.github.io/#/app/fair)捞一次金鱼、按小客人的要求送上一碗刨冰、在湖边放一朵烟花。每个摊位送一枚印章，集齐可在衣柜领取月兔灯。
- [蝴蝶花圃](https://githubypf.github.io/#/app/games/flowers)与菜地共用晴天菜园入口。种下小雏菊、郁金香和薰衣草，浇水缩短等待时间，再点花盆拍下六种蝴蝶。
- [菜园厨房](https://githubypf.github.io/#/app/kitchen)有五种食材、十道菜谱。任选两种食材开火，指针进绿区时调火。送餐会给伙伴一块专属饼干，晴天菜园的累计收获可增加亲密度奖励，不扣菜园库存。
- [桌面水族箱](https://githubypf.github.io/#/app/aquarium)开缸送两条银条鱼，在山湖岛钓到的新品种会自动入住。点击水面投喂，点击鱼种卡片切换显示。电脑支持迷你模式。
- [旅行拼图](https://githubypf.github.io/#/app/puzzle)有四幅风景和三档难度。点击或拖动交换两块，正确归位后固定。每关独立保存进度和最佳步数。

## 山湖假日

- [打开山湖假日](https://githubypf.github.io/#/app/outing)。点右上角的伙伴切换猫狗。在[伙伴小屋](https://githubypf.github.io/#/app/outing/cabin)可以改名、换毛色、抚摸、喂饼干、哄睡或陪它玩球。小屋和桌面的打盹状态同步。两个伙伴的亲密度分开记录，离开网站不会减少。
- 在浅滩、水草和深水钓鱼，出现「!」时提竿。爬山时选条路，找出倒着的物品，登顶带回纪念品。图鉴里能看到六种鱼和四种山间纪念品的线索。
- 打水漂时尽量在金色中线出手。一次达到五跳、钓到鱼或登顶都能获得一块饼干。
- 从地图进入沙滩赶海，点小沙堆或让伙伴带路，每潮三件宝贝。营地可以给棉花糖翻面、连星星、点亮萤火灯。新增四种海边藏品和三枚露营徽章，原有十件收齐后会保留山湖篇金章。
- 岛上天气按本机时间模拟。地图和钓鱼页可以切换晴天、小雨、晚霞、星夜或飘雪。雨天鱼咬钩更快，星夜去深水更容易钓到星夜鳟。
- 小屋可以布置墙纸、地毯、盆栽、挂画。每类五款，图鉴数量和猫狗亲密度可以解锁新款，试摆不会覆盖之前的布置。
- [观鸟小径](https://githubypf.github.io/#/app/outing/birds)每轮有四只鸟，树上、溪边各两只。点它们拍照，再点图鉴查看观察笔记和拍摄位置。
- 打开[萌宠衣柜](https://githubypf.github.io/#/app/wardrobe)给猫狗分别搭配头饰、颈饰和随身物。灰锁旁可查看获取条件。到[山湖图鉴](https://githubypf.github.io/#/app/outing/album)点「拍张合照」，挑选湖畔晚霞、观鸟小径或星夜营地，写上寄语，保存带有当前装扮的 PNG 明信片。
- [旅行邮局](https://githubypf.github.io/#/app/outing/mail)有海上小火车、枫叶温泉乡和雪山极光三站。猫狗各有三封来信，离开网页仍按到达时间计时。拆信得饼干和亲密度，能将带日期和邮戳的信存成 PNG。
- 出游记录保存在当前浏览器的 `ypf-outing-v1` 中。小猫的名字和毛色沿用桌面设置。玩法与像素场景在 `src/outing/`，入口在 `src/apps/Outing.vue`。

## 寻宝册

- [打开寻宝册](https://githubypf.github.io/#/app/treasure)，也可以从应用菜单或桌宠的右键菜单进入。桌面仅在收到来信、有蝴蝶或蔬菜成熟时显示相应提醒。
- 在晴天菜园收菜、给画心那篇文章补上最后一格、在旧站的故事里打开电子钟，各得一枚印章。集齐后，桌宠会戴上小雏菊草帽，可在册子里摘戴。旧存档中已有收获也会获得对应印章。
- 收菜提醒根据本机晴天菜园存档显示，不读取外站农场。可在寻宝册或设置中关闭桌面提示。收集记录保存在浏览器的 `ypf-treasure-v1` 中。文章与彩蛋的对应关系见 `src/adventure.ts`。

## 菜园和街机游戏

- **晴天菜园** 是站内的像素种菜游戏。选种子后点空地播种，再点浇水可让剩余时间减半。收获时自动卖出，按订单奖励金币，点击带锁的地块依次扩地。进度存在当前浏览器的 `ypf-garden-v1`，按成熟时间计算离线生长，清理站点数据会丢失进度。作物和订单配置见 `src/games/garden.ts`。
- **四季小农场** 通过沙箱 iframe 按需加载 [wangzifan396-wzf 的原作](https://wangzifan396-wzf.github.io/mini-browser-games/pocket-farm.html)，[项目地址](https://github.com/wangzifan396-wzf/mini-browser-games)。可用性取决于原站。浏览器限制第三方存储或弹窗时，可点「原站打开」。内嵌和原站的存档可能相互独立，切换前请通过「存档码」备份。

[打开游戏中心](https://githubypf.github.io/#/app/games)。打地鼠每局 30 秒，切换窗口自动暂停，最高分仅保存在当前浏览器。井字棋支持人机和同屏双人。像素找色共 12 关，每轮有三颗心。点亮星灯共 9 关，提示会标出下一步可以点的格子。此外还可以玩像素贪吃蛇和记忆翻牌。

新增游戏可在 `src/games/` 编写 Vue 组件，在 `src/apps/Games.vue` 注册标题、玩法简介和组件，在 `src/games/Cover.vue` 添加封面。限时游戏可参考 `Moles.vue` 使用 active 属性管理暂停，并在离开时释放定时器。

## 每日新闻

通过 [每日新闻](https://githubypf.github.io/#/app/news) 浏览 [Horizon](https://github.com/Thysrael/Horizon) 的[公开中文 Atom 订阅](https://thysrael.github.io/Horizon/feed-zh.xml)。应用打开时检查更新，保持前台时每 30 分钟复查，也支持手动刷新。日报日期、类别、评分和摘要由上游提供。按标题展开详情，右键或长按标题可复制链接。

浏览器将最近一次成功读取的订阅保存在 localStorage，更新失败时保留缓存。首次访问需要联网。订阅解析逻辑在 `src/horizon.ts`，仅从订阅中提取文本和 HTTP(S) 原文链接，不直接渲染外部 HTML。本项目没有运行 Horizon 的采集或 AI 生成服务。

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
- 工具在 `src/apps/Tools.vue` 的 tools 数组注册。简单转换用 convert，复杂编辑器可按需加载独立组件。在 `src/system.ts` 的 activityLinks 里加上同一个 id，桌面搜索和直达网址就能找到。游戏在 `src/apps/Games.vue` 注册独立组件，可参考 Snake.vue 在失去焦点时暂停。
- `src/navigation.ts` 维护搜索快捷方式与站内直达路径。在文章中可以用 `[试试甜品摊](#/app/fair/ice)` 打开玩法，关闭后继续阅读。增加像素工坊模式时，同步更新 `src/system.ts` 中的 `studioLinks` 和 `src/apps/Studio.vue` 的组件映射。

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

每次推送到 `master` 后，GitHub Actions 会自动安装依赖、检查类型、构建并将 `dist` 发布到 GitHub Pages。也可在 Actions → Publish YPF OS 中选择 Run workflow 手动重新部署。无需提交构建产物。原有的 CNAME 文件已随旧站移除。如要继续使用自定义域名，请检查仓库域名配置。

## 素材

原创像素壁纸由 AI 生成。像素时钟使用 Press Start 2P，界面线性图标来自 Lucide。
