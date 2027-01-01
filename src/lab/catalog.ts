/**
 * Labels of the music lab: for every instrument, arrangement and tap design, what it is (method)
 * and how it is made (technique), in both languages. The codes (A.., B.., C..) exist so that a
 * player can report what they liked in a few characters.
 */
export interface L {
  zh: string;
  en: string;
}

export interface Entry {
  id: string;
  code: string;
  name: L;
  /** What this choice is, musically. */
  method: L;
  /** How it is implemented. */
  tech: L;
  /** Instruments only: which synthesis family it belongs to. */
  group?: string;
}

export const GROUPS: Record<string, L> = {
  additive: { zh: '加法合成', en: 'Additive synthesis' },
  string: { zh: '弦振动物理模型', en: 'Physical string model' },
  fm: { zh: '调频合成 (FM)', en: 'FM synthesis' },
  subtractive: { zh: '减法合成', en: 'Subtractive synthesis' },
  chip: { zh: '芯片音源 (8-bit)', en: 'Sound-chip waves (8-bit)' },
  wind: { zh: '持续音（吹管）', en: 'Held tone (wind)' },
};

const ADD_ZH = '加法合成：每个音是几条指数衰减的正弦波相加，每条有自己的频率比、音量和衰减时间。全程没有噪声源。';
const ADD_EN = 'Additive: each note is a few exponentially decaying sines, each with its own frequency ratio, level and decay time. No noise source anywhere.';

const instruments: Entry[] = [
  {
    id: 'musicbox', code: 'A1', group: 'additive',
    name: { zh: '八音盒', en: 'Music box' },
    method: { zh: '梳齿拨片的声音：几乎是纯音，上面有一下很短的金属“叮”。清脆、颗粒感强。', en: 'A comb tooth: nearly a pure tone with a very short metallic "ting" on top. Crisp and grainy.' },
    tech: { zh: `${ADD_ZH} 5 条分音，比例 1 : 2 : 4.02 : 6.27 : 10.1，高分音 0.1–0.2 秒内衰减完。`, en: `${ADD_EN} Five partials at 1 : 2 : 4.02 : 6.27 : 10.1; the upper ones are gone within 0.1–0.2 s.` },
  },
  {
    id: 'celesta', code: 'A2', group: 'additive',
    name: { zh: '钢片琴', en: 'Celesta' },
    method: { zh: '毡槌敲钢片，下面有共鸣箱：比八音盒圆润、温暖。', en: 'Felt hammer on a steel plate over a resonator: rounder and warmer than the music box.' },
    tech: { zh: `${ADD_ZH} 6 条谐波分音 (1, 2, 3, 4, 6, 8)，基音衰减约 0.7 秒。`, en: `${ADD_EN} Six harmonic partials (1, 2, 3, 4, 6, 8); the fundamental decays in about 0.7 s.` },
  },
  {
    id: 'glock', code: 'A3', group: 'additive',
    name: { zh: '钟琴', en: 'Glockenspiel' },
    method: { zh: '金属条的声音：明亮，像小铃铛，余音长。', en: 'A metal bar: bright and bell-like, with a long ring.' },
    tech: { zh: `${ADD_ZH} 分音比例取真实自由金属条的 1 : 2.756 : 5.404 : 8.933（不是整数倍，所以有“钟”的味道）。`, en: `${ADD_EN} Partials at the ratios of a real free bar, 1 : 2.756 : 5.404 : 8.933 (not whole multiples, hence the bell colour).` },
  },
  {
    id: 'glass', code: 'A4', group: 'additive',
    name: { zh: '玻璃铃', en: 'Glass bells' },
    method: { zh: '小玻璃铃：比钢片琴冷一点、透明一点。', en: 'Small glass bells: cooler and more transparent than the celesta.' },
    tech: { zh: `${ADD_ZH} 分音略微“拉伸” (1, 2, 3.01, 4.2, 6.6)。`, en: `${ADD_EN} Slightly stretched partials (1, 2, 3.01, 4.2, 6.6).` },
  },
  {
    id: 'kalimba', code: 'A5', group: 'additive',
    name: { zh: '拇指琴', en: 'Kalimba' },
    method: { zh: '拇指琴：短促、木质，开头有一下“笃”。', en: 'Thumb piano: short and woody, with a quick "tok" at the start.' },
    tech: { zh: `${ADD_ZH} 基音加上 5.3 和 6.8 倍处两条很快消失的分音来模拟拨片声。`, en: `${ADD_EN} A fundamental plus two partials at 5.3 and 6.8 times that vanish quickly, for the sound of the tine.` },
  },
  {
    id: 'marimba', code: 'A6', group: 'additive',
    name: { zh: '马林巴', en: 'Marimba' },
    method: { zh: '木琴条：温暖、短，像敲木头。', en: 'A rosewood bar: warm and short.' },
    tech: { zh: `${ADD_ZH} 按马林巴琴条的调音 1 : 4 : 10，衰减只有约 0.36 秒。`, en: `${ADD_EN} Tuned like a marimba bar, 1 : 4 : 10; decays in about 0.36 s.` },
  },
  {
    id: 'zither', code: 'A7', group: 'additive',
    name: { zh: '钢弦（加法）', en: 'Steel string (additive)' },
    method: { zh: '拨钢弦的声音，泛音丰富，偏亮。可以和 A10 的物理模型古筝对比。', en: 'A plucked steel string, rich in harmonics and bright. Compare with the modelled string of A10.' },
    tech: { zh: `${ADD_ZH} 12 条整数倍谐波，越高的谐波衰减越快。`, en: `${ADD_EN} Twelve whole-number harmonics; the higher, the sooner they die.` },
  },
  {
    id: 'piano', code: 'A8', group: 'additive',
    name: { zh: '钢琴', en: 'Piano' },
    method: { zh: '踩着踏板的钢琴：有分量，余音长。', en: 'A piano with the pedal down: weighty, long ring.' },
    tech: { zh: `${ADD_ZH} 10 条分音，按琴弦刚性把第 k 条抬高到 k·√(1+0.0005k²)，并削弱第 7 条（琴槌击弦点）。`, en: `${ADD_EN} Ten partials, the k-th raised to k·√(1+0.0005k²) for string stiffness, the seventh weakened (hammer position).` },
  },
  {
    id: 'guitar', code: 'A9', group: 'string',
    name: { zh: '尼龙吉他', en: 'Nylon guitar' },
    method: { zh: '指弹尼龙弦：柔和，高音很快变暗，像真的弦在振动。', en: 'Finger-picked nylon string: mellow, the top end darkens quickly, like a real string.' },
    tech: { zh: 'Karplus–Strong 物理模型：一条长度等于一个周期的延迟线，输出经过低通滤波再送回去，等于模拟波在弦上来回反射并损耗。起振形状是拨弦点在 28% 处的三角形，音高用全通滤波器微调。', en: 'Karplus–Strong model: a delay line one period long whose output is low-passed and fed back, i.e. a wave travelling up and down a lossy string. Starts from a triangle plucked at 28 % of the length; an all-pass filter fine-tunes the pitch.' },
  },
  {
    id: 'guzheng', code: 'A10', group: 'string',
    name: { zh: '古筝（钢弦模型）', en: 'Guzheng (steel string model)' },
    method: { zh: '靠近琴码用义甲拨钢弦：亮、有金属感，余音长。', en: 'A steel string plucked near the bridge with a nail: bright, metallic, long ring.' },
    tech: { zh: 'Karplus–Strong 物理模型，同 A9，但回路低通更弱（高频留得久）、拨弦点在 12% 处、起振里混入 20% 噪声。', en: 'Karplus–Strong as A9, with a weaker loop filter (highs last longer), pluck at 12 % of the length and 20 % noise in the excitation.' },
  },
  {
    id: 'ksNoise', code: 'A11', group: 'string',
    name: { zh: '经典拨弦（噪声激励）', en: 'Classic pluck (noise burst)' },
    method: { zh: '1983 年论文里的原始算法：开头是一小段噪声，听起来像老式合成器的拨弦。', en: 'The algorithm as published in 1983: starts from a burst of noise, sounds like an early synth pluck.' },
    tech: { zh: 'Karplus–Strong 原版：延迟线初始内容是随机数，每圈取相邻两点平均。这是唯一一个音头带明显噪声的旋律音色。', en: 'Original Karplus–Strong: the delay line starts full of random numbers and each pass averages neighbours. The only tune colour with audible noise in its attack.' },
  },
  {
    id: 'epiano', code: 'A12', group: 'fm',
    name: { zh: '电钢琴', en: 'Electric piano' },
    method: { zh: '80 年代电钢琴：圆润的“咚”加一点金属音头，适合慢歌和 lo-fi。', en: 'An eighties electric piano: a round "dong" with a little metallic bite. Suits slow tunes and lo-fi.' },
    tech: { zh: '调频合成：一个正弦波去调制另一个正弦波的相位，调制深度随时间衰减，音色就从亮变暗。两组算子：1:1（琴体）和 1:14（音叉的金属声）。', en: 'FM: one sine modulates the phase of another, and the depth of modulation decays, so the tone goes from bright to dull. Two pairs: 1:1 (body) and 1:14 (the tine).' },
  },
  {
    id: 'fmBell', code: 'A13', group: 'fm',
    name: { zh: 'FM 钟', en: 'FM bell' },
    method: { zh: '合成器的钟声：比钟琴更“电”，泛音不协和，有金属的嗡鸣。', en: 'A synthesiser bell: more electric than the glockenspiel, with clangorous partials.' },
    tech: { zh: '调频合成，调制波频率是载波的 3.5 倍（非整数比产生钟的不协和泛音），调制深度 0.7 秒内衰减。高音自动降低调制深度以避免混叠失真。', en: 'FM with the modulator at 3.5 times the carrier (a non-whole ratio gives the clang), depth decaying over 0.7 s. High notes get less depth to avoid aliasing.' },
  },
  {
    id: 'sawPluck', code: 'A14', group: 'subtractive',
    name: { zh: '合成器拨弦', en: 'Synth pluck' },
    method: { zh: '电子音乐里常见的“啾”一下的短音：开头很亮，瞬间变暗。', en: 'The short "pew" of electronic music: very bright at first, dark in an instant.' },
    tech: { zh: '减法合成：两路略微失谐的锯齿波（用 polyBLEP 去掉混叠）通过一个共振低通滤波器，滤波器截止频率从高处在 0.12 秒内落下。', en: 'Subtractive: two slightly detuned sawtooth waves (polyBLEP anti-aliased) through a resonant low-pass whose cutoff falls from high in 0.12 s.' },
  },
  {
    id: 'squareLead', code: 'A15', group: 'subtractive',
    name: { zh: '方波主音', en: 'Square lead' },
    method: { zh: '空心、像单簧管的合成器主音。', en: 'A hollow, clarinet-like synth lead.' },
    tech: { zh: '减法合成：方波（只有奇次谐波）经过低通滤波器，音量 0.6 秒衰减。', en: 'Subtractive: a square wave (odd harmonics only) through a low-pass, decaying over 0.6 s.' },
  },
  {
    id: 'chipLead', code: 'A16', group: 'chip',
    name: { zh: '8-bit 脉冲波', en: '8-bit pulse' },
    method: { zh: '红白机那种电子“哔”声。', en: 'The beep of an 8-bit console.' },
    tech: { zh: '25% 占空比的脉冲波（一个周期里 1/4 时间为高），带衰减包络；用 polyBLEP 抑制混叠。', en: 'A pulse wave with 25 % duty (high for a quarter of each cycle) and a decay envelope, polyBLEP anti-aliased.' },
  },
  {
    id: 'flute', code: 'A17', group: 'wind',
    name: { zh: '竹笛', en: 'Bamboo flute' },
    method: { zh: '持续的长音，而不是“叮”一下：音会一直响到这个音符结束，后段带揉音。用来对比“颗粒音”和“连音”哪种更适合点击。', en: 'A held tone instead of a "ting": it sounds until the note is over, with vibrato arriving late. Here to compare grainy and sustained tunes under taps.' },
    tech: { zh: '5 条谐波相加并保持，0.18 秒后加入 5.2 Hz、±14 音分的颤音，音头有极轻的气声（带通噪声）。因为音长固定，点击用的单音按“音高 × 时值”逐个预渲染。', en: 'Five harmonics held, 5.2 Hz ±14 cent vibrato after 0.18 s, a very light breath (band-passed noise) at the start. As notes have a length, tap notes are pre-rendered per pitch and duration.' },
  },
  {
    id: 'ocarina', code: 'A18', group: 'wind',
    name: { zh: '陶笛', en: 'Ocarina' },
    method: { zh: '接近纯音的持续音，圆、空。', en: 'A held tone that is almost a pure sine: round and hollow.' },
    tech: { zh: '同 A17，但只有 3 条很弱的谐波，颤音 ±8 音分，气声减半。', en: 'As A17 with only three weak harmonics, ±8 cent vibrato and half the breath.' },
  },
];

const styles: Entry[] = [
  {
    id: 'original', code: 'B0',
    name: { zh: '当前关卡原版', en: 'The level as shipped' },
    method: { zh: '现在线上这一关用的配器，作为对照。', en: 'The instrumentation this level ships with, for reference.' },
    tech: { zh: '由 tools/music 里的 Python 脚本写谱并导出为 score.json；浏览器按谱合成。', en: 'Written by the Python scripts in tools/music and exported as score.json; the browser renders it.' },
  },
  {
    id: 'solo', code: 'B1',
    name: { zh: '八音盒独奏', en: 'Music box alone' },
    method: { zh: '只有旋律，没有任何伴奏。你点的每个音都听得最清楚，但不点的地方是空的。', en: 'The tune and nothing else. Every note you tap is as clear as it gets, and where you do not tap there is silence.' },
    tech: { zh: '只有一条声部（A1 八音盒）加房间混响（Freeverb：8 个梳状滤波器 + 4 个全通滤波器）。', en: 'One voice (A1 music box) and a room (Freeverb: eight comb filters and four all-pass filters).' },
  },
  {
    id: 'box', code: 'B2',
    name: { zh: '八音盒 + 分解和弦', en: 'Music box and broken chords' },
    method: { zh: '旋律下面是竖琴的八分音符分解和弦和很轻的低音。上一轮九个关卡用的就是这种思路。', en: 'Under the tune a harp plays broken chords in eighths over a very soft bass. This is the approach of the nine levels.' },
    tech: { zh: '编曲器按和弦表每半小节生成 4 个八分音符（根-五-三-五音）；竖琴和低音都是加法合成、带止音。', en: 'The arranger writes four eighths per half bar from the chord chart (root, fifth, third, fifth); harp and bass are additive with damping.' },
  },
  {
    id: 'beat', code: 'B3',
    name: { zh: '八音盒 + 节拍', en: 'Music box and a beat' },
    method: { zh: '旋律、低音，再加每拍一下轻的边击和底鼓。看看“有明确拍点”是否让点击更好对。', en: 'Tune, bass, and a light rim click with a kick on the beats. Tests whether an explicit pulse makes tapping easier.' },
    tech: { zh: '边击 = 两条 20 毫秒内衰减的正弦波（820 Hz、1730 Hz）；底鼓 = 从 110 Hz 滑到 48 Hz 的正弦波。两者都不含噪声。', en: 'Rim = two sines (820 and 1730 Hz) that decay in 20 ms; kick = a sine falling from 110 to 48 Hz. Neither contains noise.' },
  },
  {
    id: 'piano', code: 'B4',
    name: { zh: '钢琴独奏', en: 'Solo piano' },
    method: { zh: '右手旋律、左手阿尔贝蒂低音（低-高-中-高），像古典小品的钢琴改编。', en: 'Tune in the right hand, Alberti bass in the left (low, high, middle, high), like a classical piano piece.' },
    tech: { zh: '主奏 A8 钢琴；左手用带制音器的钢琴音色（音符结束后 0.2 秒内止音）。', en: 'Lead is A8 piano; the left hand uses the piano with dampers (a note stops within 0.2 s of its end).' },
  },
  {
    id: 'guitar', code: 'B5',
    name: { zh: '指弹吉他', en: 'Fingerstyle guitar' },
    method: { zh: '一把吉他：拇指在拍子上弹低音（根音、五音交替），其他手指在后半拍补和弦音。', en: 'One guitar: the thumb plays bass on the beats (root, then fifth), the fingers fill chord tones on the off-beats.' },
    tech: { zh: '全部声音由 Karplus–Strong 弦模型产生（A9）；伴奏的弦在音符结束后被“按住”止音。', en: 'Every sound comes from the Karplus–Strong string model (A9); accompaniment strings are stopped when their note ends.' },
  },
  {
    id: 'guzheng', code: 'B6',
    name: { zh: '国风古筝', en: 'Guzheng' },
    method: { zh: '古筝主奏：长音自动加“轮指”（同一根弦连续弹），每个乐句开头有一串五声音阶的上行刮奏；下面是空五度的低音。', en: 'Guzheng lead: long notes get a roll (the same string again and again), each phrase starts with a run up the five-note scale; open fifths below.' },
    tech: { zh: '主奏 A10 弦模型。装饰音由规则生成：时值 ≥ 2 拍的音每 1/4 拍重复并渐弱；前面有 ≥ 0.9 拍休止的音之前插入 4 个五声音阶音。装饰音在伴奏轨里，不需要点。', en: 'Lead is the A10 string model. Ornaments are generated by rule: notes of two beats or more repeat every quarter beat, fading; notes after a rest of 0.9 beats or more get four scale notes before them. Ornaments are in the track, not tapped.' },
  },
  {
    id: 'flute', code: 'B7',
    name: { zh: '竹笛 + 竖琴', en: 'Flute and harp' },
    method: { zh: '旋律是持续的笛声，不是“叮”一下。你点一下，这个音会一直响满它的时值。', en: 'The tune is a held flute tone, not a "ting". One tap and the note sounds for its full length.' },
    tech: { zh: '主奏 A17；每个转角音按它在谱上的时值单独预渲染成一个音频片段，点击时播放。伴奏同 B2。', en: 'Lead is A17; every turn note is pre-rendered with its written length and played on the tap. Accompaniment as B2.' },
  },
  {
    id: 'orch', code: 'B8',
    name: { zh: '小型管弦', en: 'Chamber orchestra' },
    method: { zh: '钟琴旋律，弦乐长音铺底，拨弦低音走拍子，后半段竖琴加入。比 B2 厚，但没有鼓。', en: 'Glockenspiel tune over held strings, pizzicato bass on the beats, a harp joining halfway. Fuller than B2, still no drums.' },
    tech: { zh: '弦乐 = 3 路失谐锯齿波通过 1.5 kHz 低通滤波器，起音 0.22 秒（减法合成）；拨弦低音 = 短衰减的弦模型；竖琴、钟琴 = 加法合成。', en: 'Strings = three detuned saws through a 1.5 kHz low-pass with a 0.22 s attack (subtractive); pizzicato = a short string model; harp and glockenspiel = additive.' },
  },
  {
    id: 'ambient', code: 'B9',
    name: { zh: '氛围 / 空灵', en: 'Ambient' },
    method: { zh: '玻璃铃旋律带回声，大空间混响，下面是缓慢的长音和持续低音。没有节奏型。', en: 'Glass-bell tune with echoes in a large space, slow pad chords and a drone below. No rhythm figure.' },
    tech: { zh: '回声 = 反馈延迟线（1.5 拍，每次衰减到 42%），接在混响之前；混响房间参数 0.95。长音是 2–3 条失谐正弦波，起音 0.4 秒。', en: 'Echo = a feedback delay (1.5 beats, each repeat 42 % of the last) before the reverb; reverb room 0.95. The pad is two or three detuned sines with a 0.4 s attack.' },
  },
  {
    id: 'lofi', code: 'B10',
    name: { zh: 'Lo-fi 电钢琴', en: 'Lo-fi electric piano' },
    method: { zh: '电钢琴旋律，电钢琴七和弦垫底，底鼓、边击和带摇摆的踩镲。松弛的“学习音乐”感。', en: 'Electric piano tune over electric piano seventh chords, kick, rim and swung hi-hat. The relaxed "study beats" feel.' },
    tech: { zh: '主奏和和弦都是调频合成（A12）。和弦自动加调内七音。踩镲 = 高通滤波的噪声 22 毫秒（这是带噪声的声部），后半拍延后到 0.62 拍形成摇摆。', en: 'Lead and chords are FM (A12). Chords get the seventh the key provides. Hi-hat = 22 ms of high-passed noise (a noise voice); the off-beat is delayed to 0.62 of the beat for swing.' },
  },
  {
    id: 'marimba', code: 'B11',
    name: { zh: '马林巴律动', en: 'Marimba groove' },
    method: { zh: '马林巴旋律，拇指琴切分固定音型，沙锤、底鼓、低音。轻快、带点热带感。', en: 'Marimba tune, a syncopated kalimba figure, shaker, kick and bass. Light and a little tropical.' },
    tech: { zh: '拇指琴在每小节第 1、4、6、7 个八分音符上弹和弦音。沙锤 = 带通噪声、12 毫秒起音（噪声声部）。', en: 'The kalimba plays chord tones on eighths 1, 4, 6 and 7 of each bar. Shaker = band-passed noise with a 12 ms attack (a noise voice).' },
  },
  {
    id: 'chip', code: 'B12',
    name: { zh: '8-bit 芯片音乐', en: '8-bit chiptune' },
    method: { zh: '老游戏机风格：脉冲波旋律，飞快的琶音代替和弦，三角波低音，噪声鼓。', en: 'Old console style: pulse-wave tune, fast arpeggios in place of chords, triangle bass, noise drums.' },
    tech: { zh: '4 个通道：25% 脉冲（旋律）、12.5% 脉冲（每小节 16 个音的琶音）、4-bit 阶梯三角波（低音）、采样保持噪声（鼓）。几乎不加混响。', en: 'Four channels: 25 % pulse (tune), 12.5 % pulse (arpeggio, sixteen notes a bar), 4-bit stepped triangle (bass), sample-and-hold noise (drums). Almost no reverb.' },
  },
  {
    id: 'synth', code: 'B13',
    name: { zh: '电子 / 合成器', en: 'Electronic' },
    method: { zh: '合成器拨弦旋律带回声，八分音符合成低音，长音铺底，每拍底鼓、拍手、反拍踩镲。这是最“重”的一种。', en: 'Synth-pluck tune with echo, eighth-note synth bass, a pad, a kick on every beat, claps and off-beat hats. The heaviest of the set.' },
    tech: { zh: '旋律、低音、铺底都是减法合成（锯齿波 → 共振低通，滤波器包络）。回声 0.75 拍。拍手和踩镲是噪声声部。', en: 'Tune, bass and pad are subtractive (saw → resonant low-pass with a filter envelope). Echo at 0.75 beats. Clap and hat are noise voices.' },
  },
];

const taps: Entry[] = [
  {
    id: 'tap', code: 'C1',
    name: { zh: '点击弹出旋律音', en: 'The tap plays the tune note' },
    method: { zh: '转角上的旋律音不在伴奏里，只有你点了才响，点的瞬间立刻发声。不点就没有这个音。（线上现在用的方式）', en: 'The tune notes on turns are not in the track: they sound only when you tap, at the instant you tap. No tap, no note. (What the game does now.)' },
    tech: { zh: '每个音高预渲染一个单音片段；pointerdown 事件里立刻启动一个 AudioBufferSourceNode。从点击到出声的延迟 = 浏览器和设备的音频输出延迟。', en: 'One pre-rendered clip per pitch; the pointerdown handler starts an AudioBufferSourceNode at once. Delay from tap to sound = the audio output latency of browser and device.' },
  },
  {
    id: 'quant', code: 'C2',
    name: { zh: '点击弹旋律 · 对齐节拍', en: 'Tap plays the tune, snapped to the beat' },
    method: { zh: '同 C1，但如果你点早了，音会等到谱面上那个精确时刻才响，所以早点不会让音乐听起来抢拍。点晚了仍然立刻响。', en: 'As C1, but if you tap early the note waits for its exact written instant, so early taps never rush the music. Late taps still sound at once.' },
    tech: { zh: '发声时间 = max(现在, 该转角在音频时钟上的计划时间)，用 Web Audio 的采样级定时 start(when) 实现。只有早于“输出延迟”的点击才会被对齐。', en: 'Start time = max(now, the turn’s scheduled time on the audio clock), using sample-accurate start(when). Only taps earlier than the output latency get aligned.' },
  },
  {
    id: 'reward', code: 'C3',
    name: { zh: '点击弹旋律 · 点准有泛音', en: 'Tap plays the tune, sparkle when exact' },
    method: { zh: '同 C1；如果点在 ±45 毫秒以内，会多一层高八度的轻泛音，点得准音色更亮，作为听觉奖励。', en: 'As C1; within ±45 ms of the turn an octave shimmer is added, so accurate taps sound brighter: a reward you can hear.' },
    tech: { zh: '把同一个单音片段以 2 倍播放速率、0.2 的音量再叠加一次（等于高八度）。', en: 'The same clip is layered once more at double playback rate and 0.2 gain (one octave up).' },
  },
  {
    id: 'soft', code: 'C4',
    name: { zh: '旋律弱奏打底 + 点击补足', en: 'Soft tune in the track, the tap completes it' },
    method: { zh: '伴奏里一直有 40% 音量的完整旋律，你点击再补上 60%。漏点时旋律不会断，只是变轻。点得不准时会听到两个音稍微错开。', en: 'The track always carries the whole tune at 40 %, and your tap adds the other 60 %. A missed tap leaves the tune soft, not broken. An inexact tap is heard as two notes slightly apart.' },
    tech: { zh: '转角音合成为一条独立音轨，和伴奏同一时刻启动、增益 0.4；点击的音增益 0.6，并按 C2 的方式对齐（点早时两者完全重合）。', en: 'The turn notes are rendered as a separate stem started with the track at gain 0.4; the tapped note has gain 0.6 and is aligned as in C2 (when early, the two coincide exactly).' },
  },
  {
    id: 'track', code: 'C5',
    name: { zh: '旋律在伴奏里，点击无声', en: 'Tune in the track, taps are silent' },
    method: { zh: '音乐完整地自己播放，点击只负责转向，不出任何声音。传统跑酷音游的做法；蓝牙耳机延迟大时最稳妥。', en: 'The music plays in full by itself; taps only steer and make no sound. The classic approach, and the safest with laggy Bluetooth audio.' },
    tech: { zh: '转角音轨以增益 1 与伴奏同时启动，点击不触发任何音频。', en: 'The stem of turn notes starts with the track at gain 1; taps trigger no audio.' },
  },
  {
    id: 'octave', code: 'C6',
    name: { zh: '旋律在伴奏里 + 点击叠高八度', en: 'Tune in the track, the tap doubles it an octave up' },
    method: { zh: '音乐完整播放，你点击时在上面叠一个轻的高八度同音，像给旋律“描边”。点不准也不会破坏旋律。', en: 'The music plays in full and your tap adds a light copy of the note one octave up, outlining the tune. An inexact tap cannot break the tune.' },
    tech: { zh: '同一单音片段以 2 倍速率、0.32 的音量立即播放。', en: 'The same clip at double rate and 0.32 gain, started at once.' },
  },
  {
    id: 'perc', code: 'C7',
    name: { zh: '旋律在伴奏里 + 点击是打击乐', en: 'Tune in the track, the tap is percussion' },
    method: { zh: '音乐完整播放，点击发出一下短促的木鱼/边击声，你等于在给音乐打拍子。点击声没有音高，不会和旋律冲突。', en: 'The music plays in full and a tap makes a short woodblock or rim sound: you are drumming along. The tap has no pitch to clash with the tune.' },
    tech: { zh: '木鱼 = 1040 Hz 和 2790 Hz 两条 30 毫秒衰减的正弦波（8-bit 风格下换成噪声鼓，lo-fi 和电子风格下换成边击）。', en: 'Woodblock = two sines (1040 and 2790 Hz) decaying in 30 ms (a noise drum in the 8-bit style, a rim click in lo-fi and electronic).' },
  },
  {
    id: 'chord', code: 'C8',
    name: { zh: '旋律在伴奏里 + 点击扫和弦', en: 'Tune in the track, the tap strums a chord' },
    method: { zh: '音乐完整播放，点击时扫一下当前和声的和弦（4 个音由低到高），你弹的是伴奏。', en: 'The music plays in full and a tap strums the chord of the moment (four notes, low to high): you play the accompaniment.' },
    tech: { zh: '每个和弦预渲染一个片段（4 个音相隔 26 毫秒），每个转角按和弦表查到它所在的和弦。', en: 'One clip per chord (four notes 26 ms apart); each turn looks up its chord in the chord chart.' },
  },
];

export const CATALOG = { instruments, styles, taps };

export const entryOf = (list: Entry[], id: string): Entry => list.find((e) => e.id === id) ?? list[0];
