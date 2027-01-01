/**
 * The map and camera test field: what each experiment is, how it is made, and what to look for.
 * The screen, the generated document (docs/map-lab.md) and the tests all read this one list.
 */
import { CAM_IDS, type CamId } from './cameras';
import { OCCL_IDS, type OcclId } from './plan';

export type L = { zh: string; en: string };
/** base = the comparison; mid = a candidate for medium levels; care = use sparingly; hard = hard levels only. */
export type Tier = 'base' | 'mid' | 'care' | 'hard';

export interface TrialEntry<T extends string = string> {
  code: string;
  id: T;
  name: L;
  /** What the player meets. */
  method: L;
  /** How it is made. */
  tech: L;
  /** What to pay attention to when trying it. */
  watch: L;
  tier: Tier;
}

export const TIER_TEXT: Record<Tier, L> = {
  base: { zh: '对照', en: 'baseline' },
  mid: { zh: '中等难度候选', en: 'candidate for medium levels' },
  care: { zh: '谨慎使用', en: 'use sparingly' },
  hard: { zh: '只适合困难档', en: 'hard levels only' },
};

const D: Omit<TrialEntry<OcclId>, 'code'>[] = [
  {
    id: 'none',
    name: { zh: '无遮挡（对照）', en: 'Open road (baseline)' },
    method: { zh: '路面全程可见，就是第 7–9 关现在的样子。', en: 'The whole road is in sight, as in worlds 7–9 today.' },
    tech: { zh: '不加任何东西。', en: 'Nothing is added.' },
    watch: { zh: '先玩一遍这个，记住手感，再和别的比。', en: 'Play this first and keep the feel in mind for comparison.' },
    tier: 'base',
  },
  {
    id: 'bridge',
    name: { zh: '直道上的矮隧道', en: 'Short tunnels on straights' },
    method: {
      zh: '只在两个转角之间的直道上盖一小段矮隧道：方块钻进去的一瞬间看不见，但隧道里没有任何要点的转角。',
      en: 'A short low tunnel between two corners: the head vanishes for a moment, but nothing has to be tapped inside.',
    },
    tech: {
      zh: '两面墙加平顶，高 1.25（方块顶高约 0.65），长 1.3 / 1.8 / 2.4；材质不参与镂空。从足够长的直道里每 4 / 3 / 2 段选一段，离两端转角各留一个路宽以上。',
      en: 'Two walls and a flat roof, 1.25 high (the head tops out near 0.65), 1.3 / 1.8 / 2.4 long, never cut away. Every 4th / 3rd / 2nd straight that is long enough, a road-width clear of both corners.',
    },
    watch: { zh: '纯粹“眨一下眼”，不增加判定难度——看遮挡本身能不能让画面有变化。', en: 'A blink and nothing more: does occlusion alone make the picture livelier?' },
    tier: 'mid',
  },
  {
    id: 'arch',
    name: { zh: '转角上的门楼', en: 'Gatehouses on corners' },
    method: {
      zh: '一间小门楼正好盖在转角上：这一下点击发生在看不见的地方，但进门之前能看清转角在哪，屋顶上还有一个亮块标着它。',
      en: 'A small gatehouse right on a corner: that tap happens out of sight, but the corner is plain before the head goes in and a bright stud on the roof marks it.',
    },
    tech: {
      zh: '以转角为中心的方形小屋，入口和出口按前后两段路的方向开门；每 5 / 3 / 2 个转角盖一个，相邻转角太近的跳过。',
      en: 'A square hut centred on the corner with doors along the road before and after; every 5th / 3rd / 2nd corner, skipped where the next corner is too close.',
    },
    watch: { zh: '最接近“靠听而不是靠看”的一种。轻档时四五个转角才遇到一次。', en: 'The purest “tap by ear” device. At the light setting it comes once in four or five corners.' },
    tier: 'mid',
  },
  {
    id: 'house',
    name: { zh: '连续几拍的矮房子', en: 'A low building over several beats' },
    method: {
      zh: '一段 1.5 / 2.5 / 4 拍的路整个在矮房子里，里面有一到三个转角，方块和路都看不见。每个乐句最多一处，检查点后 4 拍内不放。',
      en: 'A stretch of 1.5 / 2.5 / 4 beats runs inside a low building with one to three corners in it; head and road are both out of sight. One per phrase at most, never within four beats of a checkpoint.',
    },
    tech: {
      zh: '取这段路的包围盒，做四面墙和平顶，入口出口各开一扇门；屋顶上每个转角一个亮块。',
      en: 'The bounding box of that stretch gets four walls and a flat roof, with a door where the road enters and one where it leaves; one stud on the roof per corner.',
    },
    watch: { zh: '要盲打几个转角。亮块告诉你有几个、大概什么节奏。1.5 拍的可以当中等关的“高潮点”，4 拍的已经偏难。', en: 'Several taps are made blind; the studs tell how many and roughly when. 1.5 beats could be a medium level’s set piece, 4 beats is on the hard side.' },
    tier: 'care',
  },
  {
    id: 'roof',
    name: { zh: '高顶棚（第 10、11 关的做法）', en: 'High roof on posts (as in worlds 10–11)' },
    method: { zh: '柱子撑起一片离地约 2 的不透明顶棚，顶上有亮块标出下面的转角。', en: 'Posts carry an opaque roof about 2 above the road, with studs marking the corners under it.' },
    tech: {
      zh: '同一个包围盒，只做顶不做墙。镜头是斜着看的，所以它挡住的不是正下方，而是它后面（屏幕上方）约 3.8 个单位的地面：棚子近端下面的路其实看得见，棚子后面没盖住的路反而被挡。',
      en: 'The same bounding box with a roof and no walls. The camera looks down at an angle, so the roof hides not what is under it but the ground about 3.8 units behind it (up the screen): the near end under the roof stays in sight, and open road beyond the roof is hidden.',
    },
    watch: { zh: '注意方块是“快离开棚子时”才消失的，亮块和真正被挡的转角对不上。这是对第 5 轮做法的复查。', en: 'The head disappears late, near the far edge, and the studs do not line up with the corners that are really hidden. This re-examines what round 5 built.' },
    tier: 'care',
  },
  {
    id: 'cutaway',
    name: { zh: '会镂空的顶棚', en: 'Roof that dissolves around the head' },
    method: { zh: '顶棚更高，方块附近的那一块会被点阵镂空：方块和前面一两拍的路始终看得见。', en: 'A higher roof that dissolves in a dot pattern near the head: the head and the next beat or two of road stay in sight.' },
    tech: {
      zh: '离地 2.8，用游戏原有的镂空着色器（高度 1.4–2.6 渐变，方块前方 1–6 个单位内溶解）；材质不加“保持完整”标记即可。',
      en: '2.8 above the road, using the game’s own cutaway shader (fading in between heights 1.4 and 2.6, dissolving up to 1–6 units ahead of the head); the material simply is not marked “keep whole”.',
    },
    watch: { zh: '几乎不增加难度，主要是“有东西从头顶经过”的景观感。', en: 'Adds next to no difficulty; it is there for the feeling of passing under something.' },
    tier: 'mid',
  },
  {
    id: 'glass',
    name: { zh: '半透明顶棚', en: 'Translucent roof' },
    method: { zh: '像一层纱或玻璃：下面的路和方块变暗，但一直看得见。', en: 'Like gauze or glass: road and head go dim underneath but never out of sight.' },
    tech: { zh: '透明度 0.45 的材质，不写深度。', en: 'A material at 0.45 opacity that does not write depth.' },
    watch: { zh: '只改变气氛，用来和不透明的对比。', en: 'Changes the mood only; a comparison for the opaque roofs.' },
    tier: 'mid',
  },
  {
    id: 'pillars',
    name: { zh: '前景立柱', en: 'Columns in the foreground' },
    method: { zh: '路边立起高柱，方块经过时被柱子挡一瞬间。', en: 'Tall columns beside the road; the head slips behind one for an instant.' },
    tech: {
      zh: '柱子立在直道靠镜头一侧、离路心一个路宽的位置，这样它在屏幕上正好压住直道后半段的一点；只选足够长的直道，被挡的点保证在两个转角之间。每 3 / 2 / 1 段一根，高 2.6 / 3.0 / 3.4。',
      en: 'Each column stands on the camera’s side of a straight, one road-width from its centre, so that on screen it covers a point in the second half of that straight; only straights long enough that the hidden point lies between corners. Every 3rd / 2nd / every such straight, 2.6 / 3.0 / 3.4 tall.',
    },
    watch: { zh: '比矮隧道更“自然”的眨眼；柱子离镜头近，有视差，会带来纵深感。', en: 'A more natural blink than the tunnel; the columns are near the camera, so their parallax adds depth.' },
    tier: 'mid',
  },
  {
    id: 'walls',
    name: { zh: '夹道矮墙', en: 'Low walls along the road' },
    method: {
      zh: '每段直道两侧立起矮墙，转角处留空。方块一直看得见，但靠镜头一侧的墙会挡住远处的路面：墙越高，越只能靠“墙的形状”来读路。',
      en: 'Low walls along both sides of every straight, open at the corners. The head is always in sight, but the wall on the camera’s side hides road further on: the higher the wall, the more the route has to be read from the shape of the walls.',
    },
    tech: { zh: '墙高 0.5 / 0.7 / 0.9，厚 0.14；转角前后各留一个路宽。', en: 'Walls 0.5 / 0.7 / 0.9 high and 0.14 thick, stopping a road-width short of each corner.' },
    watch: { zh: '看得清的前方转角数会从十来个降到几个。重档在窄路的关卡上会挡住下一个转角。', en: 'The corners in clear sight ahead drop from about ten to a few. The strong setting hides the very next corner on levels with a narrow road.' },
    tier: 'mid',
  },
  {
    id: 'dark',
    name: { zh: '浓雾（视距缩短）', en: 'Thick air (short sight)' },
    method: { zh: '没有东西挡路，只是远处看不清：只看得见方块前方 12 / 9 / 6.5 个单位。每个转角上有一盏穿透雾的小灯。', en: 'Nothing stands in the way; the distance simply fades: only 12 / 9 / 6.5 units beyond the head can be seen. A small light that shows through the haze sits on every corner.' },
    tech: {
      zh: '每帧把雾的起止距离设为“镜头到方块的距离 + 视距的 45%～100%”；小灯用不受雾影响的材质。',
      en: 'Every frame the fog runs from “camera-to-head distance + 45% of the sight” to “+ 100%”; the lights use a material the fog does not touch.',
    },
    watch: { zh: '路变成一串灯。看“少看几步”会不会更紧张，还是只是更闷。', en: 'The road becomes a string of lights. Does seeing fewer steps ahead add tension, or just gloom?' },
    tier: 'mid',
  },
  {
    id: 'reveal',
    name: { zh: '迟现的路', en: 'Road that appears late' },
    method: { zh: '路只在方块前方 9 / 6.5 / 4.5 个单位内存在，再远的还没“长出来”；收集物照常显示，像面包屑。', en: 'The road exists only 9 / 6.5 / 4.5 units ahead of the head; further on it has not “grown” yet. Pickups show as usual, like breadcrumbs.' },
    tech: {
      zh: '路面材质加一个着色器开关：沿行进方向超过“方块位置 + 前视距离”的片元按点阵丢弃；同时关掉路的投影，免得影子泄露路线。',
      en: 'A shader switch on the road’s materials drops, in a dot pattern, every fragment further along the journey than “head + look-ahead”; the road’s shadow is turned off so that it does not give the route away.',
    },
    watch: { zh: '和浓雾的区别：周围景色照常可见，只有路是空的。', en: 'Unlike the thick air, the scenery stays in view; only the road is missing.' },
    tier: 'mid',
  },
  {
    id: 'decoy',
    name: { zh: '假岔路', en: 'Dead-end branches' },
    method: { zh: '在一些转角处多修一条直走的死路，看上去和真路一样，走上去就失败。', en: 'At some corners a second road carries straight on, looking like the real one; take it and the run ends.' },
    tech: { zh: '第 5 轮的做法：只是布景，不进判定；每 6 / 4 / 2 个转角一条。', en: 'As built in round 5: scenery only, never part of the judging; one every 6th / 4th / 2nd corner.' },
    watch: { zh: '这是“给错信息”，不是“少给信息”。放在这里作对照，不建议用在中等关。', en: 'This gives wrong information rather than less information. It is here for comparison and not meant for medium levels.' },
    tier: 'hard',
  },
];

const E: Omit<TrialEntry<CamId>, 'code'>[] = [
  {
    id: 'fixed',
    name: { zh: '固定机位（对照）', en: 'Fixed framing (baseline)' },
    method: { zh: '第 7–11 关现在的镜头：角度、距离不变，只跟着走。', en: 'What worlds 7–11 have now: the angle and distance never change, the camera only follows.' },
    tech: { zh: '没有镜头关键帧。', en: 'No camera keys at all.' },
    watch: { zh: '“一马平川”的感觉有一半来自它。', en: 'Half of the “flat, nothing changes” feeling comes from this.' },
    tier: 'base',
  },
  {
    id: 'sections',
    name: { zh: '乐段慢摇', en: 'Slow moves by section' },
    method: { zh: '每个乐句换一次俯仰、远近和几度的偏转，用两小节慢慢过渡——第 1–6 关的做法。', en: 'Each phrase gets a new tilt, distance and a few degrees of rotation, eased over two bars — what worlds 1–6 do.' },
    tech: { zh: '镜头关键帧排在乐句的拍点上，指数缓动（0.85 / 秒）；幅度 ×0.6 / ×1 / ×1.5，偏转不超过 9°。', en: 'Camera keys on the phrases’ beats, eased exponentially (0.85 per second); amplitude ×0.6 / ×1 / ×1.5, never more than 9° of rotation.' },
    watch: { zh: '基本不影响操作；看它够不够“有变化”。', en: 'Hardly affects play; is it enough of a change?' },
    tier: 'mid',
  },
  {
    id: 'swing',
    name: { zh: '左右摆镜', en: 'Swing left and right' },
    method: { zh: '每个乐句把镜头绕着路转到左边或右边 18° / 28° / 40°，慢慢过渡；方块在屏幕上的位置不变。', en: 'Each phrase the camera swings round the road to the left or right by 18° / 28° / 40°, slowly; the head keeps its place on the screen.' },
    tech: { zh: '关键帧的偏转角左右交替；新增“锚定”：焦点跟着视角转，方块不会被甩到屏幕边上。', en: 'Keys alternate the rotation; a new “anchor” moves the focus with the view so the head is not thrown to the edge of the screen.' },
    watch: { zh: '屏幕上的“前进方向”会歪。看多少度开始分不清左右。', en: 'The direction of travel on screen tilts. At how many degrees do left and right get confused?' },
    tier: 'mid',
  },
  {
    id: 'cut',
    name: { zh: '硬切', en: 'Hard cuts' },
    method: { zh: '和左右摆镜同样的角度，但在乐句交界处一帧切过去，同时换一次远近。', en: 'The same angles as the swing, but changed in one frame where the phrase changes, with a change of distance as well.' },
    tech: { zh: '镜头样式里的 cut 开关：关键帧不缓动，直接到位。', en: 'The rig’s `cut` style: keys apply at once instead of easing.' },
    watch: { zh: '切的那一瞬间会不会丢节奏。', en: 'Is the beat lost at the moment of the cut?' },
    tier: 'care',
  },
  {
    id: 'turn',
    name: { zh: '大转向', en: 'Big turns' },
    method: { zh: '转到 50° / 65° / 80°，接近把路横过来。', en: 'A swing of 50° / 65° / 80°, almost laying the road across the screen.' },
    tech: { zh: '同左右摆镜，角度更大，过渡更慢（0.6 / 秒）。', en: 'As the swing with larger angles and a slower ease (0.6 per second).' },
    watch: { zh: '竖屏上能看到的前方转角明显变少；社区的评分办法里每转 90° 算一份难度。', en: 'Far fewer corners ahead fit a portrait screen; the community scoring counts every 90° as a unit of difficulty.' },
    tier: 'care',
  },
  {
    id: 'low',
    name: { zh: '低机位', en: 'Low camera' },
    method: { zh: '镜头压低、拉近，地平线进到画面里。', en: 'The camera drops and moves in; the horizon comes into the picture.' },
    tech: { zh: '俯角减 9° / 13° / 17°，距离 ×0.86 / ×0.78 / ×0.7。路线横摆大的时候自动拉回，保证方块不出画。', en: 'Pitch lowered by 9° / 13° / 17°, distance ×0.86 / ×0.78 / ×0.7; the rig pulls back by itself where the route swings wide, so the head stays in frame.' },
    watch: { zh: '景色好看了，但远处的路被压扁，间距不好判断。', en: 'Prettier, but the road ahead is foreshortened and spacing is harder to judge.' },
    tier: 'mid',
  },
  {
    id: 'high',
    name: { zh: '高空俯视', en: 'High camera' },
    method: { zh: '镜头抬高，更像在看地图。', en: 'The camera rises; it reads more like a map.' },
    tech: { zh: '俯角加 18° / 28° / 40°，距离 ×1.08 / ×1.14 / ×1.2。', en: 'Pitch raised by 18° / 28° / 40°, distance ×1.08 / ×1.14 / ×1.2.' },
    watch: { zh: '路最清楚，但场景变平、没有纵深。适合转角密的段落。', en: 'The road is clearest, the scene flattest. Suits passages dense with corners.' },
    tier: 'mid',
  },
  {
    id: 'zoom',
    name: { zh: '按密度推拉', en: 'Zoom by density' },
    method: { zh: '转角密的半句拉远，转角稀的半句推近。', en: 'Half-phrases dense with corners get the wide view, sparse ones the close view.' },
    tech: { zh: '统计每半个乐句的转角密度，和中位数比较：高于中位数 ×1.22 / ×1.34 / ×1.46，否则 ×0.84 / ×0.74 / ×0.66。', en: 'The corner density of each half phrase is compared with the median: above it ×1.22 / ×1.34 / ×1.46, otherwise ×0.84 / ×0.74 / ×0.66.' },
    watch: { zh: '难的地方看得更全，简单的地方更有临场感——镜头在帮玩家。', en: 'See more where it is hard, feel closer where it is easy — the camera helps the player.' },
    tier: 'mid',
  },
  {
    id: 'orbit',
    name: { zh: '持续环绕', en: 'Constant orbit' },
    method: { zh: '镜头像钟摆一样一直绕着路缓慢摆动 ±14° / ±22° / ±32°，16 拍一个来回。', en: 'The camera swings round the road like a pendulum, ±14° / ±22° / ±32°, once every 16 beats.' },
    tech: { zh: '镜头样式里的 orbit：偏转角 = 幅度 × sin(2π·时间 / 周期)，带锚定。', en: 'The rig’s `orbit` style: rotation = amplitude × sin(2π·time / period), anchored.' },
    watch: { zh: '一直在动，会不会晕；和“每句换一次”哪个舒服。', en: 'It never rests: is that queasy? Compare with one change per phrase.' },
    tier: 'care',
  },
  {
    id: 'drift',
    name: { zh: '呼吸式跟随', en: 'Breathing follow' },
    method: { zh: '镜头不锁死方块：焦点沿着路前后游移 ±2.5 / ±3.5 / ±5 个单位（8 拍一个来回），方块在屏幕上上下漂。', en: 'The camera is not locked to the head: its focus runs ±2.5 / ±3.5 / ±5 units ahead and behind along the road (once every 8 beats), so the head floats up and down the screen.' },
    tech: { zh: '镜头样式里的 drift：前视距离上叠加一个正弦。', en: 'The rig’s `drift` style: a sine added to the look-ahead.' },
    watch: { zh: '“镜头独立于玩家”最温和的一种。', en: 'The gentlest form of a camera that moves independently of the player.' },
    tier: 'care',
  },
  {
    id: 'ahead',
    name: { zh: '远视（前视加长）', en: 'Look further ahead' },
    method: { zh: '焦点再往前 3 / 5 / 7 个单位：方块靠近屏幕下方，前面看得更远。', en: 'The focus moves 3 / 5 / 7 units further ahead: the head sits lower on the screen and more road shows in front.' },
    tech: { zh: '关键帧的 ahead 参数；同时拉远 ×1.1 / ×1.18 / ×1.26，保证方块不出画。', en: 'The keys’ `ahead`, with the distance ×1.1 / ×1.18 / ×1.26 so the head stays in frame.' },
    watch: { zh: '手指会不会挡住方块。', en: 'Does the thumb cover the head?' },
    tier: 'mid',
  },
  {
    id: 'pulse',
    name: { zh: '随拍律动', en: 'Pulse on the beat' },
    method: { zh: '每一拍镜头轻轻前倾 1.5% / 3% / 5% 再回来。', en: 'On every beat the camera leans in by 1.5% / 3% / 5% and settles back.' },
    tech: { zh: '镜头样式里的 pulse：距离 ×(1 − 幅度·e^(−5·拍内相位))。打开“减弱动效”时关闭。', en: 'The rig’s `pulse` style: distance ×(1 − amount·e^(−5·phase within the beat)). Off with “reduce motion”.' },
    watch: { zh: '节拍感更强，还是干扰。', en: 'Does it strengthen the beat or get in the way?' },
    tier: 'care',
  },
];

export const TRIAL = {
  occl: D.map((e, i) => ({ ...e, code: `D${i}` })) as TrialEntry<OcclId>[],
  cams: E.map((e, i) => ({ ...e, code: `E${i}` })) as TrialEntry<CamId>[],
};

/** The three simple levels the experiments run on. */
export const TRIAL_LEVELS = ['ode', 'farewell', 'elise'] as const;

// the lists must cover every id exactly once, in the plan's order
if (TRIAL.occl.map((e) => e.id).join() !== OCCL_IDS.join() || TRIAL.cams.map((e) => e.id).join() !== CAM_IDS.join()) throw new Error('trial catalog out of step with the plans');
