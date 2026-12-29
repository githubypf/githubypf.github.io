import {
  currentGame,
  windows,
  activityLinks,
  openActivity,
  openApp,
} from '../../system'
import { visitFlowers, visitGarden } from '../../adventure'
import { visitFair } from '../../fair/ticket'
import { goOut } from '../../outing/trip'

type Route = [string, string, () => void, (() => string | undefined)?]
const gardenBusy = () =>
  windows.games && currentGame.value && currentGame.value !== 'garden'
    ? '游戏中心还有一局，先换张票吧。'
    : undefined
const toolsBusy = () =>
  windows.tools ? '工具箱正在使用，先换张票吧。' : undefined
const activity = (id: 'draw' | 'swatches') => () =>
  openActivity(activityLinks.find((item) => item.id === id)!)

export const routes: Route[][] = [
  [
    ['晴天菜园', '给自己种一份明天的早餐。', visitGarden, gardenBusy],
    ['伙伴小屋', '有人在等你回家摸摸头。', () => goOut('cabin')],
    ['星野露营', '在篝火旁，烤一颗棉花糖。', () => goOut('camp')],
    ['桌面水族箱', '先不忙，看看小鱼怎么游。', () => openApp('aquarium')],
    ['我的文章', '找篇短文，陪你喝完这杯茶。', () => openApp('blog')],
    ['湖上烟花', '替今天放一朵小烟花。', () => visitFair('sky')],
    ['湖边钓鱼', '把鱼竿抛远一点，等个惊喜。', () => goOut('lake')],
  ],
  [
    ['观鸟小径', '听，树梢有谁在唱歌？', () => goOut('birds')],
    ['山间远足', '翻过山坡，看看日出吧。', () => goOut('hike')],
    ['沙滩赶海', '退潮啦，去找一只寄居蟹。', () => goOut('beach')],
    ['蝴蝶花圃', '种一朵花，等一位带翅膀的客人。', visitFlowers, gardenBusy],
    ['旅行拼图', '把散落的风景拼回原样。', () => openApp('puzzle')],
    ['夜市捞金鱼', '试试小纸网能捞到几条鱼。', () => visitFair('scoop')],
    ['落日水漂', '看看小石头能在水面跳几下。', () => goOut('skip')],
  ],
  [
    ['像素手绘', '来画一朵只有八个像素的小花。', activity('draw')],
    ['配色灵感', '给下一场日落挑五种颜色。', activity('swatches'), toolsBusy],
    ['心情日历', '用一句话，留住今天的小事。', () => openApp('journal')],
    ['菜园厨房', '挑两样食材，试试新菜谱。', () => openApp('kitchen')],
    ['夜市甜品摊', '给小客人做一碗水果刨冰。', () => visitFair('ice')],
    ['萌宠衣柜', '给毛孩子搭一套出游穿搭。', () => openApp('wardrobe')],
    ['旅行合照', '去图鉴拍张合照，写一句纪念。', () => goOut('album')],
  ],
]

export const stops = routes.flatMap((list, line) =>
  list.map(([name, hint, go, busy]) => ({ name, hint, line, go, busy })),
)
