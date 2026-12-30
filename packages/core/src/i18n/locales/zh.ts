/**
 * 简体中文 · 完整本地化语言包。
 *
 * 覆盖全部 UI 文本、全部领域与分类、工艺术语、交互实验
 * （含 Studio 3D 场景的前后对比标签与滑块）、修复配方与常见症状。
 * 所有键均受 `LocalePack` 严格类型校验，并在提示词中保留标准英文工艺触发词。
 */
import type { LocalePack } from '../types';
import { ZH_EYE } from '../eye/zh';

export const localePack: LocalePack = {
  locale: 'zh',
  ui: {
    meta: { appName: 'DeepVocab', title: 'DeepVocab：哪里不对，用词说清楚' },
    nav: {
      source: '源代码',
    },
    wall: {
      groups: {
        graphics: '光照与 3D',
        gamefeel: '游戏手感',
        design: '界面与字体',
        motion: '动效物理',
        audio: '音频混音',
      },
    },
    word: {
      specimen: '实时标本',
      copy: '复制提示词',
      copied: '提示词已复制',
      copyCode: '复制代码版',
      copyImage: '复制生图版',
      addPack: '加入提示词包',
      inPack: '已在提示词包中',
      proof: '看盲测 A/B 对比',
      proofImages: '对比两张 AI 图片',
      live: '回到标本',
      related: '接下来看什么',
      how: '它如何起作用',
      pitfall: '什么时候别用',
      math: '背后的数学',
      aliases: '也叫',
      walk: '其他词',
      previous: '上一个词',
      next: '下一个词',
    },
    scene: {
      before: '之前',
      after: '之后',
      reset: '重置视角',
      drag: '拖动分界线对比，拖动画面环视。',
      compare: '拖动分界线对比。',
      handle: '拖动圆形手柄。',
      orbit: '拖动或用方向键环视',
      retry: '重试 3D',
      stored: '此浏览器无法运行实时场景，这里显示的是预先存好的图片',
    },
    pack: {
      title: '提示词包',
      lead: '你收集的词，合成一份精准的说明。',
      copy: '复制提示包',
      share: '复制分享链接',
      clear: '清空',
      remove: '移除',
      empty: '这里还是空的。在词的页面上加入，或选一个配方。',
      shared: '这些词来自你打开的链接，你自己的提示词包还在。',
      overloadWarning: '已超过 {max} 个术语。先从三到六个开始，删掉那些不影响结果的。',
      recipes: '打开配方',
    },
    routes: {
      title: '配方',
      lead: '有些问题需要好几个词。配方会按有效的顺序给出它们。',
      verify: '验收标准',
      back: '全部配方',
    },
    common: { close: '关闭', copied: '已复制 ✓', failed: '浏览器不允许' },
    eye: ZH_EYE,
    ab: {
      title: '盲测 A/B 对比',
      split: '对比',
      plainTag: '普通提示词',
      deepTag: '用了行话',
      without: '不用',
      with: '用了',
      score: '盲测得分：不用行话 {before}，用行话 {after}',
      basePrompt: '两边都收到的要求',
      verdict: '{judge} 的评语',
      openPlain: '打开没用行话的版本',
      openDeep: '打开用了行话的版本',
      loading: '正在加载实时应用…',
      compare: '普通提示词与 +DeepVocab 分屏对比，可使用左右方向键拖动。',
      explain:
        '同一个模型把每份需求做两遍，一遍用行话，一遍不用。另一个模型在不知道哪份是哪份的情况下打分。{total} 组里，用了行话更好的有 {wins} 组，打平 {ties} 组，更差的有 {losses} 组。',
      plainLine: '普通那份收到的是',
      record: '所有打过分的对比',
      recordNote:
        '每组只跑了一次，而且分数评的正是那些词所要求的手艺。所以分数更高说明词被理解了，并不代表整个应用更好。这其实是两种测试。{skillTotal} 组给的是完整的技能文件：更好 {skillWins} 组，更差 {skillLosses} 组。另外 {lineTotal} 组只给了一到三行：更好 {lineWins} 组，打平 {lineTies} 组，更差 {lineLosses} 组。',
      recordSkill: '给了完整的技能文件',
      recordLines: '只给了一到三行',
    },
  },
  domains: {
    graphics: {
      name: '3D 图形与实时渲染',
      shortName: '3D 图形',
      tagline: '从光源出发一路追踪到最终像素，在帧预算内把质感做真实。',
      categories: {
        'lighting-gi': {
          name: '布光与全局光照',
          description: '先给光源找准理由，再追踪光线在空间里一次次弹射。',
        },
        'shadows-occlusion': {
          name: '阴影与环境遮蔽',
          description: '从脚下那道影子的宽窄与虚实，一眼读出物体是否稳稳着地。',
        },
        reflections: {
          name: '反射',
          description: '镜头移动时，让镜面与水面的倒影始终符合真实物理角度。',
        },
        'pbr-materials': {
          name: 'PBR 材质与表面',
          description: '靠高光形态、微表面起伏和自然磨损，区分真黄铜与漆面塑料。',
        },
        'geometry-culling': {
          name: '几何与边缘处理',
          description: '把面数花在能勾勒轮廓、能接住高光的倒角与关键结构上。',
        },
        'atmosphere-sky': {
          name: '大气与雾效',
          description: '让阳光穿过薄雾与尘埃，把空间前后层次自然拉开。',
        },
        water: {
          name: '水体',
          description: '把浪峰的真实运动与水面的掠射反光连成一体。',
        },
        'post-camera': {
          name: '后期与相机光学',
          description: '管好焦平面与高光滚降，让暗室内和烈日窗外都能共存。',
        },
        composition: {
          name: '构图与边缘',
          description: '先安排好暗部、亮部和轮廓，再花时间做细节。',
        },
      },
    },
    design: {
      name: 'UI、排版与视觉设计',
      shortName: '界面设计',
      tagline: '告别“再大气一点”，用精准词汇做出一眼可读的专业界面。',
      categories: {
        'layout-geometry': {
          name: '布局与几何',
          description: '对齐靠视觉重心而非死卡像素框，让嵌套圆角与留白自然服帖。',
        },
        'hierarchy-contrast': {
          name: '层级与对比',
          description: '靠明度、字重和分组设计视线路径，决定用户先看什么、后看什么。',
        },
        'typography-rhythm': {
          name: '排版与韵律',
          description: '行宽、字号、基线节奏与等宽数字，让阅读和扫视毫无阻力。',
        },
        'surfaces-color': {
          name: '表面与色彩',
          description: '用明度阶梯和感知均匀的色彩体系建立层次，不再乱加边框和阴影。',
        },
        'interaction-systems': {
          name: '交互系统',
          description: '遵循人机定律与状态边界，让每次点击和悬停都干脆稳当。',
        },
        'structure-findability': {
          name: '结构与可查找性',
          description: '东西怎么分组、怎么命名、怎么并排放，才能一眼找到一个，也能同时比较许多个。',
        },
        'mistake-proofing': {
          name: '防错设计',
          description: '把控件、警示和状态安排好，让错误的操作很难发生，发生了也马上看得见。',
        },
      },
    },
    gamefeel: {
      name: '游戏手感、动画与关卡工艺',
      shortName: '游戏手感',
      tagline: '调准一次起跳的宽容度、一记重击的顿挫感，拼出严丝合缝的世界。',
      categories: {
        'controls-kinesthetics': {
          name: '操控与动作手感',
          description: '从按下按键到起跳腾空的每一毫秒，都要跟手且公平。',
        },
        'impact-camera': {
          name: '打击感与镜头反馈',
          description: '用精准顿帧与镜头创伤给每次命中注入真实分量。',
        },
        'world-building-kits': {
          name: '关卡搭建与模块化套件',
          description: '定好统一网格，让场景部件像乐高一样严丝合缝地拼接迭代。',
        },
        'space-wayfinding': {
          name: '空间与寻路',
          description: '走在一个地方里是什么感觉，以及它如何不靠路牌就指明方向。',
        },
        'rules-fairness': {
          name: '规则与公平',
          description: '不会把玩家困死的规则，和让人觉得公平的运气。',
        },
      },
    },
    motion: {
      name: '动效与交互物理',
      shortName: '动效物理',
      tagline: '别再说“更丝滑一点”，用弹簧阻尼、初速度和迟滞阈值调出真手感。',
      categories: {
        'physics-curves': {
          name: '物理模型与曲线',
          description: '弹簧、阻尼和动量——让界面移动自带物理惯性的底层数学。',
        },
        'interruptibility-input': {
          name: '可打断性与输入稳定',
          description: '随时响应手指变卦，用双阈值彻底根治边缘抽搐与误触发。',
        },
        'character-animation': {
          name: '角色动画',
          description: '角色靠什么显得活着：身体各部分如何分工，停下来时又在做什么。',
        },
      },
    },
    audio: {
      name: '音频与空间氛围',
      shortName: '音频混音',
      tagline: '听得见的空间感、分量与清晰度：专业游戏与产品的声音语言。',
      categories: {
        'spatial-acoustics': {
          name: '空间声学',
          description: '声音从哪来、隔着什么墙、在多大房间里回荡，一听便知。',
        },
        'mix-dynamics': {
          name: '混音与动态控制',
          description: '管好电平、动态余量与闪避关系，让关键声音永远清晰透出。',
        },
      },
    },
  },
  terms: {
    'motivated-lighting': {
      label: '动机布光',
      summary: '画面里的每一束光都能找到合理来源——比如台灯、窗户或屏幕。',
      explanation:
        '好的电影画面里，你一眼就能看出光从哪来：台灯的暖黄、电视的冷蓝、窗外倾泻的天光。动机布光意味着每盏灯都有画面内的实体或环境作交代，哪怕实拍时藏了大柔光箱，阴影方向和眼神光也必须指向那个可见光源。',
      naiveVsCraft: {
        naive: '一盏正面平光跟着镜头跑，哪儿都一样亮。',
        craft: '人物一转头离开窗户，半边脸自然暗下去。',
      },
      insteadOf: ['灯光看着好假', '不知道这光从哪来的', '画面太平没氛围', '像开了棚拍平光'],
      promptFragment:
        '使用 motivated lighting，让所有主光都来自画面内可见实体光源并遵循平方反比衰减，把无源环境光压到 0.15 以下。',
      imagePrompt:
        '采用 motivated lighting，确保画面里的每一处高光和阴影都明确来自可见光源，彻底去掉平铺的环境补光。',
      triggerHighlight: 'motivated lighting',
      pitfall: '乱加第二盏强主光，会让观众误以为实心墙上凭空多出一扇窗。',
    },
    'rim-light': {
      label: '轮廓光 / 逆光',
      summary: '从主体后方打来的一道亮边，把暗色主体干净地从深色背景里抠出来。',
      explanation:
        '想想站在夕阳前的人：发丝和肩头会镶上一圈纤细的亮边，瞬间把人和暗背景分开。轮廓光把光源放在主体斜后方，亮边只出现在迎向光源的曲面边缘，宽窄取决于表面曲率和光源大小。',
      naiveVsCraft: {
        naive: '人物全身套了一圈死板的均匀白描边。',
        craft: '亮边在衣领处被遮断，又在发丝与肩头重新接上。',
      },
      insteadOf: ['主体融进黑背景里了', '人物边缘像贴纸描边', '暗部看不清轮廓'],
      promptFragment:
        '在镜头后方 145° 补一盏窄角逆光 SpotLight，用干净的 rim light 把主体剪影从暗背景中托出来。',
      imagePrompt:
        '在主体后方加入一道克制清晰的 rim light，勾勒肩颈与发丝轮廓，把主体利落地从深色背景中分离出来。',
      triggerHighlight: 'rim light',
      pitfall: '只按视角算假轮廓光而不做遮挡检测，会导致光线诡异地穿透衣领和遮挡物。',
    },
    'volumetric-fog': {
      label: '体积雾',
      summary: '真正有三维深度的雾气，能托出光柱并在空气中投下实体阴影。',
      explanation:
        '老式雾效只是给远处蒙一层死灰蒙版，而体积雾把镜头前的空气切成三维体素网格（froxels），每个格子都知道雾有多浓、被哪盏光照到，所以车灯或阳光能直接在空气中切出立体的丁达尔光束。',
      naiveVsCraft: {
        naive: '整屏蒙了一层发白滤镜，所有灯都灰蒙蒙的。',
        craft: '只有光束经过的那片空气亮起来，暗处依旧通透。',
      },
      insteadOf: ['雾像一层白色蒙版', '空气没有层次感', '光柱出不来', '远处和近处糊成一片'],
      promptFragment:
        '加入各向异性 volumetric fog（Henyey-Greenstein g≈0.65）并配合阴影贴图生成体积光柱，拉开前中后景层次。',
      imagePrompt:
        '加入轻盈克制的 volumetric fog，让斜射光线在空气中形成柔和光束，借空气透视自然推远背景层次。',
      triggerHighlight: 'volumetric fog',
      pitfall: '时域混合权重拉太高时，快速晃动的手电筒会在雾里拖出长长的残影。',
    },
    gobos: {
      label: '遮光片 / 光斑投影',
      summary: '挡在灯前的镂空图案，在墙面和地面投下斑驳树影、百叶窗或窗格光影。',
      explanation:
        '片场灯光师会在聚光灯前插一块镂空板（gobo，意为“置于光学镜头之前”），投出摇曳树影或黑色电影式的百叶窗条纹，暗示镜头外还有真实世界。在 3D 里，给灯光挂一张黑白遮罩贴图，几乎零开销就能换来满满氛围感。',
      naiveVsCraft: {
        naive: '地板上一个光秃秃、边缘整齐的聚光灯圆斑。',
        craft: '微微晃动的树叶光斑打散了主光，让人瞬间联想到窗外的树。',
      },
      insteadOf: [
        '墙面空荡荡太单调',
        '光照太干净太死板',
        '聚光灯像手电筒画了个圆',
        '镜头外感觉空无一物',
      ],
      promptFragment:
        '给主光挂载一张单色 gobo / light cookie 投影遮罩，并加轻微 UV 漂移来打散呆板的大片亮面。',
      imagePrompt:
        '在平坦墙面和地面投射柔和的 gobo 斑驳光影（如树叶、百叶窗或窗棂），打破单调均匀的光照。',
      triggerHighlight: 'gobo',
      pitfall: '如果不管远近投影边缘都刀切般锐利，看起来就像墙上贴了张花纹贴图，而不像真实投影。',
    },
    'color-bleeding': {
      label: '溢色 / 环境色反光',
      summary: '明亮的彩色墙面会通过漫反射弹射光，把相邻物体的阴影面染上淡淡环境色。',
      explanation:
        '把一只白花瓶放在红墙边，朝向红墙的那一侧会泛出淡淡暖红——光线打在红漆上带上红色，再弹到花瓶上。正是这种溢色让场景里的东西看起来“真待在同一个空间里”，没有它就会显得像抠图拼贴。',
      naiveVsCraft: {
        naive: '后期滤镜把整个花瓶都染成粉红色。',
        craft: '只有面向红墙的背光面吃进了一层柔和暖红反光。',
      },
      insteadOf: ['红地毯对周围一点影响都没有', '物体像抠图贴进去的', '阴影死灰没生气'],
      promptFragment:
        '开启多跳漫反射 GI（光照贴图、DDGI 或球谐探针），让相邻阴影面自然吃进真实 color bleeding 反光。',
      imagePrompt:
        '加入克制自然的 color bleeding，让受强光照射的彩色墙面通过弹射光把邻近白色物体的暗部染上淡淡暖色。',
      triggerHighlight: 'color bleeding',
      pitfall: '材质反照率（albedo）设得过亮过饱和，会把细腻的环境反光变成廉价霓虹溢色。',
    },
    'contact-shadows': {
      label: '接触阴影',
      summary: '物体与桌面、地面紧贴处那道细黑影，没它东西看着就像飘在半空。',
      explanation:
        '低头看踩在地上的鞋底：鞋边和地面相接处有一道极细极黑的缝。普通阴影贴图因为精度和偏移（bias）根本画不出这么细的缝，导致角色和杯子像悬空几厘米。接触阴影在屏幕深度里朝光源短距离步进，把那道压实重量的细影找回来。',
      naiveVsCraft: {
        naive: '靴底和地面之间漏出一道亮缝，像浮着走。',
        craft: '着地的鞋跟压出紧实黑缝，抬起的鞋尖则自然留空。',
      },
      insteadOf: ['脚看着像飘在地上', '杯子像浮在桌面上', '东西像 P 上去的', '没有落地感'],
      promptFragment:
        '朝主光方向补充 0.05–0.25 m 的屏幕空间 contact shadows，把所有落地物体的底部牢牢钉在支撑面上。',
      imagePrompt:
        '在每个静止物体与桌面、地面的接触边压出紧实锐利的 contact shadows，消除悬浮感并立刻建立重量感。',
      triggerHighlight: 'contact shadows',
      pitfall: '光线步进距离设太长，会把不相关的前后景深度错误地连出假阴影。',
    },
    'bevel-edges': {
      label: '倒角与圆角边缘',
      summary: '把刀切般的 90° 计算机直角换成微小的斜切或圆角，让边缘接住一道纤细高光。',
      explanation:
        '看看手边的桌子、手机或笔记本：现实世界里几乎没有数学意义上的绝对直角。哪怕只有一毫米宽的微小倒角，也会在转角处接住一道利落的高光细线，把相邻面清楚分开，瞬间甩掉“默认方块”的廉价 CG 味。',
      naiveVsCraft: {
        naive: '两块板子在数学直角处硬碰硬，边缘死黑一条线。',
        craft: '微小的倒角上挂着一道纤细亮线，结构交代得清清楚楚。',
      },
      insteadOf: ['棱角看着太假太电脑化', '方块边缘没有高光', '模型像默认正方体', '硬表面没质感'],
      promptFragment:
        '给硬表面转角加上 1–3 mm 的 beveled edges 或加权法线倒角，让掠射光在棱边上拉出干净高光。',
      imagePrompt:
        '为所有硬表面模型打造精细的 beveled edges，让每条棱线接住纤细通透的高光，告别死板的 CG 锐直角。',
      triggerHighlight: 'beveled edges',
      pitfall: '不管什么零件都套同一个大圆角半径，会把冷峻金属板做成像充气泡沫玩具。',
    },
    'microfacet-roughness': {
      label: '微表面粗糙度',
      summary: '决定反射像镜子一样锐利，还是像拉丝金属、磨砂皮革那样柔散铺开。',
      explanation:
        '抛光钢勺能清楚照出窗户，拉丝锅底却只剩一道柔和宽亮带。放大看，粗糙表面布满朝向各异的微小凹凸，每块小镜面把光反射到略微不同的方向。微表面模型（常用 GGX）用粗糙度一个参数描述这些微镜面的离散程度。',
      naiveVsCraft: {
        naive: '整扇门用一个固定光滑度数值，看着像整体注塑塑料。',
        craft: '常被手摸的门把手抛光发亮，周围漆面保持柔和半哑光。',
      },
      insteadOf: ['看着像塑料', '所有东西都油腻腻反光', '高光全都一模一样', '材质区分不开'],
      promptFragment:
        '用精细绘制的贴图驱动 PBR microfacet roughness（绝不用单一常量），明确拉开镜面、缎面和哑光区域的反光差异。',
      imagePrompt:
        '在不同部件间拉开丰富的 microfacet roughness 层次——抛光金属边锐利闪烁，相邻的皮革与漆面呈柔和缎面与哑光。',
      triggerHighlight: 'microfacet roughness',
      pitfall:
        '不少管线里光泽度贴图（Gloss）和粗糙度贴图（Roughness）正好相反，打包通道前务必核对。',
    },
    'specular-occlusion': {
      label: '高光遮蔽',
      summary: '挡住深缝、凹槽和屋檐下不该出现的明亮天空反射，消灭“缝隙发光”怪象。',
      explanation:
        '低头看看车库金属架的底面：它上方被架板挡得严严实实，绝不该映出湛蓝天空。高光遮蔽会检查反射方向是否真的通向开放天空，还是被附近几何体挡住了，从而彻底干掉金属凹槽里诡异发亮的假反光。',
      naiveVsCraft: {
        naive: '金属架底面和深凹槽里诡异地映出明亮蓝天。',
        craft: '高光只停留在敞开的边缘，深槽内部干净压暗。',
      },
      insteadOf: ['金属缝隙里莫名其妙发亮', '室内模型漏出天空反光', '凹槽看着很假'],
      promptFragment:
        '用腔体 AO 与粗糙度推导 specular occlusion（Lagarde 公式），彻底杜绝深槽与暗缝漏出明亮天空反射。',
      imagePrompt:
        '在深凹槽、散热格栅和底面拐角施加真实的 specular occlusion，让被遮挡的暗缝彻底屏蔽多余天空反光。',
      triggerHighlight: 'specular occlusion',
      pitfall: '直接拿标量漫反射 AO 去乘高光，可能会把透过窄缝照进来的真实镜面反射也一刀切没。',
    },
    'edge-wear': {
      label: '曲率边缘磨损',
      summary: '顺着凸出的棱角和常碰的扣件自然掉漆露金属，而平展凹面保持完好。',
      explanation:
        '拿起一只用旧的铁皮工具箱或老相机：漆面绝不会在平整侧面均匀掉漆，磨损都集中在凸起的棱边、边角和手指常抠的锁扣处。曲率贴图能自动抓出凸起棱线，再叠一层手感遮罩，就能做出真实使用痕迹，而不是全身描银边。',
      naiveVsCraft: {
        naive: '所有棱角都被程序化描了一圈等宽银白边。',
        craft: '只有常碰的锁扣和凸出边角露出零星底材钢色，大面漆层完整。',
      },
      insteadOf: ['道具太新像刚出厂', '磨损描边太假太均匀', '脏迹像胡乱泼上去的'],
      promptFragment:
        '用烘焙的凸曲率贴图驱动 curvature-based edge wear，只在暴露棱角和常接触处露底漆和抛光，摒弃全图均匀做旧贴图。',
      imagePrompt:
        '加入克制的 curvature-based edge wear，仅在凸出棱边、卡扣和手持处呈现细微掉漆与金属光泽，大块平面保持干净。',
      triggerHighlight: 'curvature-based edge wear',
      pitfall: '烘焙出的曲率贴图常混进 UV 接缝和三角面折痕，直接拿来当磨损遮罩会穿帮。',
    },
    'height-stratified-wear': {
      label: '高度分层磨损',
      summary:
        '按真实物理高度分层排布墙脚潮渍、人手磨亮的缎面光泽与檐下重力水痕，告别满墙均匀平铺的随机脏迹。',
      explanation:
        '走在任何真实的走廊或街道里，岁月痕迹都遵循重力和人手高度。离地 25 厘米的墙脚最容易积聚深色潮气水渍与鞋尖踢痕；门边与开关附近的齐腰到齐肩高度，经年累月被无数双手摸出温润反光；高处窗台与檐口下方则垂着雨水流痕与热空气带起的烟尘。真实的墙面在纵向上是有故事的，绝不是贴了一整张平铺噪点图。',
      naiveVsCraft: {
        naive: '整面墙被一张均匀的柏林噪点脏迹贴图从头糊到尾。',
        craft: '墙脚潮湿发暗、开关周围留有人手磨亮的柔光带，檐口下方挂着纵向水痕。',
      },
      insteadOf: [
        '脏迹像均匀贴上去的',
        '墙面像随便铺了层做旧噪点',
        '老化效果又平又假',
        '做旧缺乏真实重力感',
      ],
      promptFragment:
        '用世界空间高度驱动 height-stratified wear——墙脚接地面保留潮湿深色水渍带，人手可及高度呈现手摸抛光的缎面粗糙度，檐口下方添加纵向重力流痕，摒弃满墙均匀做旧噪点。',
      imagePrompt:
        '为墙面与建筑结构呈现真实的 height-stratified wear——墙脚沿线带有潮湿深色溅水痕，齐腰高度留有细微人手磨亮的柔光，檐口下方垂落纤细纵向水痕，绝不使用均匀平铺的脏迹。',
      triggerHighlight: 'height-stratified wear',
      pitfall:
        '把每一层磨损都拉到最满，会把有人气的真实建筑变成废墟鬼屋；磨损必须克制，且明确呼应地面接触、高频触碰区与上方挑檐。',
    },
    'macro-waviness': {
      label: '宏观微起伏',
      summary:
        '给大块平面加入细腻的低频缓波起伏，让掠射光在抹灰墙、玻璃与金属板上柔和荡漾，告别死板的 CG 数学平面。',
      explanation:
        '现实里没有绝对数学平整的墙面、玻璃窗或金属板。手工抹灰墙每米都会有几毫米的轻微波浪；钢化玻璃在窗框之间微微拱曲；冲压铝板在接缝之间会自然鼓起（俗称“油罐效应”）。正着看几乎察觉不到，但只要一束掠射光斜扫过去，这些宽广的低频法线起伏就会瞬间把冰冷的计算机多边形变成触手可及的真实建筑。',
      naiveVsCraft: {
        naive: '数学意义上的绝对平面拉出一道僵硬笔直的激光高光。',
        craft: '柔和的低频波纹让掠射光在墙面与玻璃倒影上自然微漾。',
      },
      insteadOf: [
        '墙面看着像一片平板多边形',
        '大块表面太死板太数学化',
        '玻璃倒影太笔直太像 CG',
        '大平面缺乏真实起伏感',
      ],
      promptFragment:
        '用细腻的低频 macro-waviness 扰动大块建筑与金属表面法线（0.4–2 m 波长内倾斜 0.3–1.5°），让掠射光与倒影自然微漾，不再显得像死板平面。',
      imagePrompt:
        '赋予大面墙体、玻璃幕墙与烤漆面板克制的 macro-waviness，在低角度掠射光下泛出柔和微漾的波纹，告别数学般笔直生硬的合成平面。',
      triggerHighlight: 'macro-waviness',
      pitfall:
        '高频凹凸噪点只会让表面像疙疙瘩瘩的塑料或湿泥巴；必须把振幅压极小、波长拉宽，确保正视平整、只在掠射角显露柔和波纹。',
    },
    fresnel: {
      label: '菲涅尔效应',
      summary: '视线越贴着表面斜看，物体就越像镜子；正着看则透出本身颜色。',
      explanation:
        '低头垂直看池塘，你能看清水底石子；抬头斜望远处水面，它就成了映出天空的镜子。玻璃、车漆、湿路面甚至皮肤都遵循这个规律。着色器用 Schlick 近似来模拟：正视时保持基础反射率 F₀，视线越掠射，反射率越飙升至接近 100%。',
      naiveVsCraft: {
        naive: '玻璃从哪个角度看都反射同样强度的倒影。',
        craft: '正看通透见底，斜看边缘自然转成清晰镜面。',
      },
      insteadOf: ['看着像廉价塑料', '玻璃像画上去的', '水面从头到脚都死反光'],
      promptFragment:
        '启用物理准确的 Schlick Fresnel reflections（绝缘体 F0 ≈ 0.04），让表面正视显本色、掠射边缘自然拉亮成镜面。',
      imagePrompt:
        '呈现物理真实的 Fresnel reflections——正面柔和显露材质本色，顺着视线掠射的轮廓边缘自然提亮出清脆镜面反光。',
      triggerHighlight: 'Fresnel reflections',
      pitfall: '在已有 PBR 着色器上再手写一层菲涅尔轮廓光，会把边缘反光叠加过头。',
    },
    'tone-mapping': {
      label: '色调映射',
      summary: '把刺眼的超高亮度柔和压进屏幕可显示范围，不让高光死白一片。',
      explanation:
        '正午阳光比台灯亮几千倍，但显示器亮度上限很窄。没有色调映射，所有亮部都会硬切（clip）成同一块惨白补丁。色调映射就像胶片宽容度，把最亮的高光柔和滚降下来，让烈日下的窗帘和灯泡既耀眼又保住色彩和纹理。',
      naiveVsCraft: {
        naive: '整扇亮窗直接过曝成一块死白矩形。',
        craft: '刺眼晴空旁，窗帘褶皱与暖色过渡依然清晰可辨。',
      },
      insteadOf: ['亮部全过曝死白了', '高光颜色发漂发脏', '画面发灰没电影感'],
      promptFragment:
        '在线性 HDR 空间末尾接入 AgX 或 ACES filmic tone mapping，让高光平滑滚降而不出现硬切死白或色相偏移。',
      imagePrompt:
        '采用富有胶片质感的 filmic tone mapping 处理高光，亮部柔和滚降保留细节，暗部扎实干净。',
      triggerHighlight: 'filmic tone mapping',
      pitfall: '单靠一条拟合的 RGB 曲线并不能等同于完整的 ACES 色彩管线。',
    },
    'subsurface-scattering': {
      label: '次表面散射 (SSS)',
      summary: '光线钻进皮肤、蜡烛或树叶内部漫射后再透出来，形成温润透光感。',
      explanation:
        '拿手电筒照手指缝，指尖会透出暖红；点燃的蜡烛边缘总是温润发亮。这是因为光不是在表面硬弹走，而是穿透进半透明内部散射后再钻出来。没有 SSS，人物皮肤和耳朵就会像灰扑扑的石膏或塑料；红光在皮肤里穿得最远，所以明暗交界处会微微泛暖。',
      naiveVsCraft: {
        naive: '整张脸像开了十级磨皮，细节全糊了。',
        craft: '鼻翼与耳廓透出柔和暖红，但皮肤毛孔的高光依然清晰。',
      },
      insteadOf: ['皮肤看着像石膏像', '耳朵不透光很死板', '人物像塑料娃娃'],
      promptFragment:
        '为有机半透明材质开启物理校准的 subsurface scattering（Burley SSS + 厚度贴图），呈现细腻的逆光透射暖感。',
      imagePrompt:
        '加入细腻的 subsurface scattering，让光线轻柔穿透皮肤、叶片或玉石的薄边，泛出温润通透的内发光。',
      triggerHighlight: 'subsurface scattering',
      pitfall: '场景单位比例设错时，SSS 散射半径失调，会把真人皮肤渲染成融化的蜡烛。',
    },
    'bokeh-depth-of-field': {
      label: '景深与散景 (Bokeh)',
      summary: '把焦点锁死在主体上，让前后景失焦光斑化成真实镜头般的柔和圆斑。',
      explanation:
        '真实相机镜头一次只能对准一个焦平面，离焦点越远越模糊，远处的点光源会化作由光圈叶片决定的柔和光斑（散景）。景深模拟的正是这种光学规律，瞬间甩掉“从近到远全清晰”的塑料 CG 感。',
      naiveVsCraft: {
        naive: '像手机人像模式硬抠图，主体边缘一圈生硬高斯模糊。',
        craft: '主体眼神锐利如刀，背景路灯自然化成带光圈形状的通透光斑。',
      },
      insteadOf: ['背景虚化像抠图糊掉', '远景灯光糊成一团泥', '全画面一样清晰太像 CG'],
      promptFragment:
        '基于真实弥散圆计算前后景分离的 bokeh depth of field，让焦外高光点凝聚成干净通透的光学圆斑。',
      imagePrompt:
        '主体焦平面锐利清晰，搭配浅景深 bokeh depth of field，将远景灯光柔和融化为细腻奶油般的圆形光斑。',
      triggerHighlight: 'bokeh depth of field',
      pitfall:
        '每像素只采一个深度值时，宽前景虚化背后被遮挡的背景信息无法凭空恢复，容易露边缘伪影。',
    },
    bloom: {
      label: 'HDR 辉光 (Bloom)',
      summary: '让真正极亮的物体（灯泡、太阳、霓虹）向外溢出一层柔和光晕，绝不糊掉普通白墙。',
      explanation:
        '夜里抬头看路灯，灯周围总有一圈柔和的光晕：人眼和相机镜头会把进来的所有光都散射掉一点点。辉光重现的就是这个过程。每个像素都把百分之几的光散到四周，但只有最亮的光源散出的光多到看得见：内圈紧凑明亮，外圈又宽又淡。',
      naiveVsCraft: {
        naive: '硬阈值一刀切，连普通白纸和墙面都套了一圈廉价霓虹光环。',
        craft: '只有真正高能量的光源向外自然柔散，旁边的白色哑光物体依旧锐利。',
      },
      insteadOf: ['到处都是刺眼霓虹光圈', '灯泡亮得像贴了块白漆', '加完发光整张图发蒙'],
      promptFragment:
        '使用能量守恒的多级金字塔 physically plausible bloom（低混合系数 0.03–0.06，无生硬阈值），只让真实 HDR 发光体泛出柔晕。',
      imagePrompt:
        '加入克制的 physically plausible bloom，只在最耀眼的光源周围散开柔和光学光晕，绝不让画面整体发灰起雾。',
      triggerHighlight: 'physically plausible bloom',
      pitfall: '不做能量归一化的加法模糊会悄悄抬高全图亮度，直接破坏原本的曝光平衡。',
    },
    pcss: {
      label: 'PCSS 接触硬化软阴影',
      summary: '阴影在物体着地处锐利如刀，拉得越远越自然柔化散开。',
      explanation:
        '把铅笔竖在台灯下的桌面上：笔尖挨着桌面的影子极其清晰，笔尾投出的影子却又宽又糊。光源越大、遮挡物离地越远，半影就越宽。PCSS（百分比更近软阴影）会逐像素估算遮挡距离，动态放大模糊核来还原这种物理规律。',
      naiveVsCraft: {
        naive: '椅脚贴地处和椅背高处投出的影子一样糊成贴纸。',
        craft: '着地的椅脚影子清晰利落，高处椅背的投影则柔和散开。',
      },
      insteadOf: ['阴影模糊得像喷枪画的', '整条影子从头到尾一样死硬', '阴影看着不真实'],
      promptFragment:
        '使用 PCSS 遮挡物搜索实现 contact-hardening soft shadows：接触点锐利紧实，随投射距离增加平滑柔化。',
      imagePrompt:
        '渲染自然物理的 contact-hardening soft shadows，物体着地处影缘锐利清晰，向远处延伸时柔和渐变虚化。',
      triggerHighlight: 'contact-hardening soft shadows',
      pitfall: '在距离比计算里误用非线性深度值，会让半影宽度的变化彻底失真。',
    },
    gtao: {
      label: 'GTAO 环境遮蔽',
      summary: '在墙角、缝隙和物体底部自然压暗环境光，让结构稳稳咬合在一起。',
      explanation:
        '看看两面墙相交的墙角，或沙发底下的地板：哪怕屋里很亮，那些死角也会稍暗一些，因为四面八方能照进去的漫反射光变少了。GTAO（真值环境遮蔽）通过深度缓冲估算每个点被周围几何体挡住的天空视野，只压暗环境光，让物体稳稳坐实。',
      naiveVsCraft: {
        naive: '所有物体轮廓外圈都被糊了一圈脏兮兮的灰黑边。',
        craft: '只有真正狭小的夹角和底缝失去漫反射补光，受光面干净透亮。',
      },
      insteadOf: ['墙角脏兮兮发黑', '接缝处太平没有立体感', '家具像飘在地板上'],
      promptFragment:
        '计算基于地平线积分的 GTAO ambient occlusion 并结合多跳反照率补偿，压实角落层次的同时杜绝脏灰光圈。',
      imagePrompt:
        '用克制细腻的 ambient occlusion 压深缝隙、墙角和物体底部的暗部层次，让所有结构稳稳咬合落地。',
      triggerHighlight: 'ambient occlusion',
      pitfall: '把 AO 直接乘到最终画面上会把直射阳光也一起抹黑，它只该作用于环境间接光。',
    },
    'multi-bounce-gi': {
      label: '多跳全局光照 (GI)',
      summary: '光线在房间里来回弹射好几次，自然照亮直射光照不到的角落和暗部。',
      explanation:
        '窗外阳光照在地板上，弹到天花板，再折进走廊——所以大白天室内背光处从不会死黑一团。每次弹射表面都会吸收一部分能量，光线逐渐变柔变暗。多跳 GI 就是模拟这连续几次弹射，让整个空间通透呼吸起来。',
      naiveVsCraft: {
        naive: '拐过第一个弯，楼梯间就直接黑成无底洞。',
        craft: '转角平台依然承接着墙面弹过来的柔和微光，层次清晰。',
      },
      insteadOf: ['角落黑成死洞', '光线在门口戛然而止', '阴影里一点细节都看不见'],
      promptFragment:
        '开启能量守恒的 multi-bounce indirect light（3 跳及以上漫反射），让背光角落保留柔和通透的可读层次。',
      imagePrompt:
        '用柔和的 multi-bounce indirect light 填充室内背光角落，让阴影保持通透层次而非死黑一片。',
      triggerHighlight: 'multi-bounce indirect light',
      pitfall: '每跳都把累积总光强重复灌回场景，会让房间越弹越亮、违背能量守恒。',
    },
    'kelvin-color-temperature': {
      label: '开尔文色温',
      summary: '用具体开尔文数值定义光线的冷暖——暖黄室内灯配冷蓝天光，层次立现。',
      explanation:
        '烛光是深橙（约 1900 K），家用台灯是暖黄（2700 K），正午日光偏中性（5500 K），阴天与天空暗部泛冷蓝（6500–9000 K）。在同一个画面里把暖色室内主光和冷色环境天光搭起来，冷暖对比一出，空间深度和时刻氛围瞬间拉满。',
      naiveVsCraft: {
        naive: '整张图盖了一层橘色滤镜，所有光源都是同一种白。',
        craft: '同一页书上，左边吃着暖黄台灯光，右边漫着窗外冷蓝天光。',
      },
      insteadOf: ['所有灯都是同一种死白', '画面冷冰冰像医院', '色彩没有冷暖层次'],
      promptFragment:
        '按真实物理 Kelvin color temperature 设定每盏灯（2700K–3200K 暖主光配 6500K–9000K 冷天光补光），拉出干净冷暖对比。',
      imagePrompt:
        '用真实的 Kelvin color temperature 拉开冷暖层次——琥珀色室内暖光与清冷蓝色天光暗部自然交汇。',
      triggerHighlight: 'Kelvin color temperature',
      pitfall: '色温只在黑体曲线上冷暖移动，无法单独描述荧光灯那种发绿的偏色（tint）。',
    },
    'parallax-occlusion-mapping': {
      label: '视差遮蔽贴图 (POM)',
      summary: '不加模型面数，却让砖墙与石缝随视角移动产生真实凸起和互相遮挡。',
      explanation:
        '从侧面走过真砖墙时，凸出的砖块会挡住后面的灰缝；普通法线贴图侧看依然像贴了张纸。POM 通过在切线空间里顺着视线步进高度图，动态偏移采样坐标并做自阴影，让平面材质长出实打实的立体凹凸。',
      naiveVsCraft: {
        naive: '砖缝像印在平纸板上的花纹，一斜看就露馅。',
        craft: '镜头一偏，凸起的砖边自然遮住凹进去的砂浆缝。',
      },
      insteadOf: ['砖墙像贴了层壁纸', '斜着看凹凸感全没了', '表面看着平平无奇'],
      promptFragment:
        '对高度图执行带自阴影的切线空间光线步进 POM，在平整建筑表面做出真实的 parallax occlusion depth。',
      imagePrompt:
        '在砖石、瓦片和浮雕表面刻画出深邃的 parallax occlusion depth，斜看时凹缝被凸起棱边真实遮挡。',
      triggerHighlight: 'parallax occlusion depth',
      pitfall: 'POM 改变不了模型外轮廓线，露在空气中的大转角边缘还是得靠真实几何建模。',
    },
    'gerstner-waves': {
      label: '盖斯特纳波浪',
      summary: '波峰尖挺、波谷宽平的真实海浪，告别像圆筒滚动一样的卡通正弦波。',
      explanation:
        '观察海面上的浮木：它不是原地上下蹦，而是画着小圆圈——波峰向前推、波谷向后拉。这种水平位移把浪尖挤得陡峭、把浪谷拉得平缓。盖斯特纳波把每个顶点按多组不同方向的圆周轨迹叠加位移，瞬间做出真海浪。',
      naiveVsCraft: {
        naive: '一排排平行的正弦波像活塞一样直上直下。',
        craft: '错落有致的尖挺浪峰迎风前倾，之间铺着宽阔起伏的浪谷。',
      },
      insteadOf: ['海浪像滚动的塑料管', '水面只是僵硬地上下起伏', '浪形太假太规则'],
      promptFragment:
        '用多方向叠加的 Gerstner waves 位移水面顶点并解析计算法线，呈现尖挺浪峰与宽平浪谷。',
      imagePrompt:
        '用自然的 Gerstner waves 塑造开阔海面——微尖的浪峰、宽广起伏的浪谷以及锐利的天空掠射反光。',
      triggerHighlight: 'Gerstner waves',
      pitfall: '多组波浪叠加的总陡度（steepness）过高时，浪尖会自己打结穿模。',
    },
    'concentric-border-radius': {
      label: '同心圆角',
      summary: '嵌套圆角必须共享同一个圆心：内圆角 = 外圆角 − 内边距，拐角缝隙才处处等宽。',
      explanation:
        '圆角卡片里套圆角按钮或图片时，如果内外给同一个圆角值，斜角处的缝隙会突然鼓起变宽，直边处又挤得很窄，内层元素显得臃肿生硬。减去内边距（外 24 px − 间距 8 px = 内 16 px），两条圆弧就同心等距，整块面板像一整块 CNC 切削出来的精密硬件。',
      naiveVsCraft: {
        naive: '外卡片、内面板和小标签全写死 16 px 圆角，每个转角缝隙都鼓包。',
        craft: '外 24 px、边距 8 px → 内 16 px → 标签 8 px，圆弧同心，缝隙严丝合缝。',
      },
      insteadOf: ['圆角看着怪怪的', '嵌套卡片很笨重', '里面那层圆角像硬塞进去的', '转角缝隙不均匀'],
      promptFragment:
        '所有嵌套容器统一采用 concentric border radius：由共享圆角与间距 token 推导内圆角 = max(0, 外圆角 − 内边距)，保证每层转角缝隙处处等宽。',
      imagePrompt:
        '嵌套圆角面板严格采用 concentric border radius，每个内圆角与外圆角同心对齐，拐角留白环宽均匀如精密仪器。',
      triggerHighlight: 'concentric border radius',
      pitfall:
        '当内边距大于外圆角时，内层应归零成直角（0）而非硬凑负数；间距很大的松散子元素也不必强行同心。',
    },
    'tonal-layering': {
      label: '明度分层',
      summary: '靠背景灰阶的细微明暗台阶拉开层级，不再满屏乱画粗边框和重阴影。',
      explanation:
        '对比一下现代精致软件和老式表格后台：后者白底上铺满灰框白卡，前者用柔和浅灰做画布底、纯白做抬起卡片、略深一档做凹陷输入框。暗色模式下反过来——越高越亮。只需三四个克制的中性灰台阶，不用一条粗线也能层次分明。',
      naiveVsCraft: {
        naive: '纯白页面上堆满纯白卡片，全靠 1 px 实线边框和浓重阴影硬隔开。',
        craft: '浅灰底（L 0.97）、纯白卡片（L 1.0）、微凹输入框（L 0.95），不画重线照样层次分明。',
      },
      insteadOf: ['边框太多看着好乱', '暗色模式糊成一团', '卡片套卡片太累赘'],
      promptFragment:
        '用 tonal layering 建立界面层次：设计 3–4 级中性 OKLCH 明度台阶（底面 → 卡片 → 凹槽 → 浮层，每级 ΔL ≈ 0.02–0.04）搭配 1 px 低透明度细线，取代粗边框与重阴影。',
      imagePrompt:
        '通过克制的 tonal layering 构建界面纵深，用细腻的中性灰阶明度差自然区分画布、卡片与凹陷输入区。',
      triggerHighlight: 'tonal layering',
      pitfall: '暗色模式把底色设成纯黑（#000）会堵死向下凹陷的明度空间，建议从 L 0.15–0.20 起步。',
    },
    'dark-mode-halation': {
      label: '暗色层级与光晕抑制',
      summary: '暗色界面靠“越高越亮 + 顶边微光棱线”显层次，绝不用纯黑配刺眼纯白字。',
      explanation:
        '投影在深色背景上几乎看不见，所以暗色模式需要自己的高度语言：用深墨色代替 #000，每抬高一层（卡片、弹层、弹窗）就提亮一点，并在顶边加一条 1 px 的微弱高光棱线模拟受光。正文改用柔和灰白，因为纯白配纯黑会让散光用户看文字四周发毛起晕（halation）。',
      naiveVsCraft: {
        naive: '#000 纯黑底配 #FFF 纯白字，照搬浅色模式的投影——所有浮层糊成一团黑，文字刺眼发虚。',
        craft:
          '深墨底（L ≈ 0.16），每升一层明度 +0.03，顶边 1 px 约 8% 白色微光棱线，柔和灰白正文（L 0.92）。',
      },
      insteadOf: [
        '暗色模式太平了',
        '暗色下卡片融进背景看不见',
        '黑底白字看着刺眼发虚',
        '暗色模式投影没效果',
      ],
      promptFragment:
        '从深墨底而非 #000 构建 dark mode elevation：正文用柔和灰白（~L 0.92），抬升表面逐级变亮，并在浮层顶边加 1 px 微弱高光棱线代替无效投影。',
      imagePrompt:
        '沉稳耐看的暗色界面采用 dark mode elevation：深墨色画布、逐级提亮的浮层面板、顶边微弱高光棱线以及柔和灰白正文。',
      triggerHighlight: 'dark mode elevation',
      pitfall: '千万别直接反色浅色主题；顶边高光也要极克制，画得太白会像廉价描边而不是光线。',
    },
    'tabular-numerals': {
      label: '等宽数字',
      summary: '让 0–9 每个数字占完全相同的宽度，价格列小数点齐刷刷对齐，计时器跳动绝不晃动。',
      explanation:
        '见过那种每秒都在左右抽搐的倒计时或行情表吗？因为常规字体里“1”比“8”窄。只要加一行 CSS（`font-variant-numeric: tabular-nums`），每个数字就放进等宽格子：数字实时跳动时纹丝不动，财务表格和仪表盘立刻清爽专业。',
      naiveVsCraft: {
        naive: '倒计时每跳一秒整行字就左右哆嗦，表格里的金额锯齿般参差不齐。',
        craft: '所有计时器、指标卡和数字列开启 `tabular-nums` 并右对齐，小数点笔直成一线。',
      },
      insteadOf: ['倒计时数字一直在抖', '表格里的数字对不齐', '数据看板看着很乱'],
      promptFragment:
        '为所有动态数字和对比数据开启 tabular numerals（font-variant-numeric: tabular-nums），右对齐并固定小数位，让数值跳动时小数点纹丝不动。',
      imagePrompt:
        '在财务表格、KPI 仪表盘与计时器中启用 tabular numerals，所有数字按固定槽位纵向齐整排列。',
      triggerHighlight: 'tabular numerals',
      pitfall: '长篇正文里用等宽数字会让“1”前后显得松散漏风，正文句子仍应保留比例数字。',
    },
    'fitts-law': {
      label: '菲茨定律',
      summary: '目标越大、离手越近，点得越快越准；又小又远的按钮只会让人频频点偏。',
      explanation:
        '试着边走路边去点手机弹窗角落里那个 16 px 的小“×”——点两次都点空，第三次还误关了别的。这就是菲茨定律：目标越小越远，操作难度越高。触控热区至少做到 44×44 pt（图标可以小，但透明点击热区要撑大），把高频按钮放到顺手位置或屏幕边缘。',
      naiveVsCraft: {
        naive: '16 px 的关闭图标配严丝合缝的 16 px 点击框，还藏在弹窗最远角。',
        craft: '视觉上依然是精致的 16 px 图标，但外包 44 px 宽裕热区，高频操作触手可及。',
      },
      insteadOf: ['按钮太难点了', '老是点偏误触', '工具栏挤在一起很别扭'],
      promptFragment:
        '按 Fitts’s law 设计控件尺寸与布局：点击热区 ≥ 44 px（可透明外扩），高频主操作放在指针动线或屏幕边缘，危险删除操作刻意拉开安全距离。',
      triggerHighlight: 'Fitts’s law',
      pitfall:
        '把“删除”这类不可逆危险操作做得又大又近只会加速手滑——菲茨定律同样教你把危险按钮放远。',
    },
    'optical-alignment': {
      label: '视觉对齐',
      summary: '按人眼感受到的“视觉重心”来摆位置，而不是死卡外接矩形框的数学中心。',
      explanation:
        '把播放键 ▶ 三角形严格按外框居中放进圆按钮里，肉眼看绝对偏左——因为三角形大部分面积堆在左边底边上。视觉对齐就是顺着重心往右微调 1–3 px，直到人眼看着稳稳居中。圆形图标和方形图标并排时同理，修正值应直接写进图标组件里。',
      naiveVsCraft: {
        naive: '纯靠 Flexbox 按 SVG viewBox 居中，播放三角看着歪左边，箭头贴着文字太紧。',
        craft: '三角形右移约 1/6 宽度，图标与文字间距按字形微调，补偿值沉淀在图标组件中。',
      },
      insteadOf: ['播放按钮看着偏左了', '图标和文字没对齐', '明明居中了怎么看着歪'],
      promptFragment:
        '采用 optical alignment 替代机械外框居中：方向性三角形右移约 w/6，并按视觉重心平衡图标与文字基线。',
      imagePrompt:
        '对方向图标与圆形按钮应用精准的 optical alignment，依据视觉重心而非死板外接框实现稳妥居中。',
      triggerHighlight: 'optical alignment',
      pitfall:
        '别在每个调用处手写零散 margin 硬凑——补偿应该封在图标或按钮组件里，否则一重构全散架。',
    },
    'visual-hierarchy': {
      label: '视觉层级',
      summary: '让用户扫一眼就明白先看什么、再看什么、哪些可以略过。',
      explanation:
        '好海报一眼先抓主标题，再看主图，最后才是小字说明。视觉层级就是用大小、对比度、字重、位置和留白排好的注意力顺序。每个界面只能有一个绝对主角——如果到处都是加粗高饱和，就等于没有重点。很多时候压暗次要信息比放大主按钮更管用。',
      naiveVsCraft: {
        naive: '标题、价格、按钮和角标全都又粗又艳，眼睛在屏幕上到处乱撞。',
        craft: '一个高对比主按钮、一个清晰标题、辅助信息压到 60% 对比度——眯起眼糊看顺序依旧清楚。',
      },
      insteadOf: ['画面没重点', '不知道该先看哪', '界面太吵太杂乱', '再抓眼球一点'],
      promptFragment:
        '建立清晰的 visual hierarchy：单视图只保留一个绝对视觉焦点、2–3 个次级锚点，压弱辅助元信息并通过眯眼模糊测试。',
      imagePrompt:
        '构建一目了然的 visual hierarchy：唯一醒目的主操作焦点、利落的主标题以及退居二线的柔和辅助信息。',
      triggerHighlight: 'visual hierarchy',
      pitfall: '层级乱时狂加亮色是大忌；绝大多数层级问题靠“给次要元素做减法”就能立刻治好。',
    },
    'typographic-measure': {
      label: '排版行宽',
      summary: '控制每行文字长度在最舒服的阅读区间，让视线换行时绝不串行。',
      explanation:
        '读报纸窄栏很轻松，读横跨整块宽屏的长句子却非常累眼，因为视线从行尾跳回下一行开头很容易找丢。行太短又会读得断断续续。英文最佳行宽约 45–75 字符（66 字符是黄金值，对应中文约 28–38 字），网页里用 `max-width: 65ch` 锁住正文栏宽最省心。',
      naiveVsCraft: {
        naive: '正文横跨整个 1440 px 宽屏，一行塞进 180 个字符像一堵字墙。',
        craft: '正文栏宽锁在 65ch、行高 1.5–1.6，表格和大图按需破栏展开。',
      },
      insteadOf: ['字太多像一堵墙', '读着特别累眼', '换行老是串行找不着北'],
      promptFragment:
        '将正文设为舒适的 typographic measure（60–75 字符 / max-width: 66ch），行高 1.5–1.6 并贴合 4 px 基线节奏，移动端收窄至约 45ch。',
      imagePrompt:
        '采用杂志般舒适的 typographic measure 排布中等宽度正文栏，绝不让文字横跨宽屏铺满边缘。',
      triggerHighlight: 'typographic measure',
      pitfall: '行宽限制只适用于连续阅读的正文，别硬套到表格单元格、短标签或代码块上白白浪费空间。',
    },
    'apca-perceptual-contrast': {
      label: 'APCA 感知对比度',
      summary: '按人眼真实可读性打分的现代对比度标准，彻底解决暗色模式下灰字看不清的坑。',
      explanation:
        '老旧的 WCAG 2 对比度常常给黑底上几乎看不清的灰字判“通过”，却把橙底白字这种很好读的组合判“失败”。APCA 贴合人眼视觉生理：区分浅底深字与深底浅字的极性差异，并把字号和字重算进去。输出 Lc 分数——长正文建议 ≥90、正文底线 75、大号 UI 字 60、占位符 30。',
      naiveVsCraft: {
        naive: '所有配色只机械套“4.5:1”，暗色下的 13 px 细灰字账面达标，屏幕上看却费劲。',
        craft: '按文字角色与字号设定目标 Lc 值，浅色与暗色主题因极性不同分开精调。',
      },
      insteadOf: ['对比度达标但还是看不清', '暗色模式灰字糊得看不见', '小字发虚费眼'],
      promptFragment:
        '用 APCA perceptual contrast 校验全站文字（正文 Lc ≥75、UI 标签 ≥60、大标题 ≥45），浅色与暗色极性分别验收。',
      imagePrompt:
        '通过 APCA perceptual contrast 保证极致可读性，无论浅色还是暗色界面，正文、标签与标题都清脆易读。',
      triggerHighlight: 'APCA perceptual contrast',
      pitfall:
        'APCA 尚未成为法定合规标准；有政务或无障碍合规要求时，需先满足 WCAG 2.x AA 再叠加 APCA 把关。',
    },
    'oklch-color-space': {
      label: 'OKLCH 感知色彩空间',
      summary: '相同明度数值在人眼里就真的同样亮，做多色标签和渐变再也不发灰不刺眼。',
      explanation:
        '在 HSL 里把黄色和蓝色都设成“50% 亮度”，黄色亮得刺眼、蓝色却暗得发沉，用它转色相做色板永远高矮不齐。OKLCH 的 L 就是人眼真实感知亮度，C 是色度，H 是色相：按 L 等步进能拉出均匀色阶，不同颜色的徽章一样醒目，跨色渐变中间也不会脏灰。',
      naiveVsCraft: {
        naive: '状态色全用 hsl(…, 70%, 50%)：黄色晃眼、蓝色沉底，渐变中间发灰发泥。',
        craft:
          '全部色板用 oklch(L C H) 定义，同级语义色统一 L 值，渐变指定 `in oklch` 并按色相限幅色域。',
      },
      insteadOf: ['配色看着有的亮有的暗不齐整', '渐变色中间发灰发脏', '黄色太扎眼蓝色又太暗'],
      promptFragment:
        '在 OKLCH color space 中编写色阶体系：等步进递增明度 L、同级语义色对齐相同 L 值，并使用 `in oklch` 做渐变插值。',
      imagePrompt:
        '在感知均匀的 OKLCH color space 中调和色板，让同等重要的多色徽章与强调色在不同色相下保持一致视觉明度。',
      triggerHighlight: 'OKLCH color space',
      pitfall: '高色度 OKLCH 颜色在老旧 sRGB 屏幕上会静默裁切变色，务必检查色域并提供回退值。',
    },
    'modular-assets': {
      label: '模块化场景资产',
      summary: '按统一网格尺寸做的建筑与关卡部件，像乐高一样严丝合缝拼出整个大世界。',
      explanation:
        '乐高积木能随便互拼，靠的是统一凸点间距。模块化关卡美术同理：墙、地板、门框、转角全都严格对齐同一套网格（如 4 m）并把轴心放进格点，四五十个基础件就能无缝搭出整片街区，再混入破损变体与装饰条就能打破重复感。',
      naiveVsCraft: {
        naive: '每个房间单独手捏异形模型，拼在一起到处漏缝且改一处动全身。',
        craft: '严丝合缝的网格拼装套件，接缝藏在结构线里，配变体件自然去重。',
      },
      insteadOf: ['场景拼起来到处漏缝', '关卡改起来太慢了', '看着像复制粘贴的灰盒'],
      promptFragment:
        '基于统一吸附网格构建 global modular assets，配套转角件、装饰收口条与破重复变体件，实现无缝拼装与高速迭代。',
      imagePrompt:
        '用严谨的 global modular assets 搭建建筑场景——统一网格严密咬合的重复结构件，配细微变化件且零穿帮接缝。',
      triggerHighlight: 'global modular assets',
      pitfall: '破重复的变体件太少时，一条走廊里就会暴露明显的网格复制节律。',
    },
    'negative-fill': {
      label: '负补光',
      summary: '在主体旁边放一块黑色的东西吸掉反射光，不动任何一盏灯，暗面就会更暗。',
      explanation:
        '在浅色房间里，墙面就像一盏盏弱灯，把光反射进每一处阴影，脸就变平了。剧组会在暗面一侧、画面边缘之外立一块黑旗或黑布。它挡住了后面的墙，墙光照不到脸上，阴影变深，颧骨也就显出来了。亮面几乎不变，因为它的光来自灯。先让暗面比亮面低两档左右，再把黑布移近或移远来调整。',
      naiveVsCraft: {
        naive: '墙面把阴影填满，两边脸颊的明度几乎一样。',
        craft: '暗面脸颊比亮面低两档，亮面脸颊和墙面保持原样。',
      },
      insteadOf: ['脸没有立体感', '明明加了灯，光还是很平', '阴影发灰，像蒙了一层雾'],
      promptFragment:
        '在暗面一侧加入 negative fill：在画面边缘外放一块大的黑色哑光板，挡住环境光和反射光；主光不变，也不要增加灯。',
      imagePrompt:
        '使用 negative fill：画面外的一块黑色表面吸走反射光，让主体的暗面深沉而有形，亮面保持不变。',
      triggerHighlight: 'negative fill',
      pitfall:
        '直接调低环境光会让整张画面变暗。negative fill 只作用于一侧，而且要有反射光可以拿走：在全黑的房间里它不起作用。',
    },
    'family-of-angles': {
      label: '角度族',
      summary: '灯放在哪些位置，才会经由光亮表面正好反射进镜头：这些位置的集合。',
      explanation:
        '抛光金属没有自己的亮度，它只显示镜头视线反弹之后落到的东西。从相机向表面两端各画一条线，再把它们反射出去，空间里就出现一个楔形区域，这就是角度族。灯在楔形里，金属就发亮；灯在外面，再强也不会在平整的抛光金属上留下倒影，金属映出的是房间的其余部分。所以要从相机往回推：想要明亮的金属，就用大面积柔光填满楔形；想去掉反光，就让它空着；想要柔和的渐变，就让光源的边缘落在楔形里面。',
      naiveVsCraft: {
        naive: '一盏强灯在楔形之外：旁边的柠檬照得很亮，刀刃却是黑的。',
        craft: '同一盏灯移进楔形，刀刃从头到尾都亮了。',
      },
      insteadOf: ['金属看起来又平又灰', '有一块难看的高光，挪灯也没用', '屏幕上全是反光'],
      promptFragment:
        '按照 family of angles 给光亮表面布光：算出相机在它上面看到的反射区域，放一个大柔光箱，让它的边缘落在这个区域内，形成柔和渐变，其他灯都放在区域之外。',
      imagePrompt:
        '按照 family of angles 给光亮表面布光：一个大柔光箱映在上面，形成明亮柔和的渐变，过渡干净，没有杂乱的高光点。',
      triggerHighlight: 'family of angles',
      pitfall:
        '这个区域会跟着相机移动：为一个视角调好的高光，换个视角就没了。曲面几乎能看到整个房间，所以需要非常大的光源。',
    },
    'shift-lens': {
      label: '移轴镜头',
      summary: '镜头向上平移，相机保持水平，高楼就会笔直站立，而不是向后倒。',
      explanation:
        '把相机仰起来拍高楼，两侧墙面会向中间倾斜，因为感光元件不再与墙面平行。移轴镜头让相机保持水平，只把镜头向上推，屋顶进入画面，所有竖线仍然是竖直的。建筑摄影师就是这样拍的，所以他们的照片看起来很稳。在 3D 里，这是一个偏心投影矩阵：俯仰角为零，相机高度约 1.6 米，把视锥向上移。',
      naiveVsCraft: {
        naive: '为了拍到屋顶把相机仰起来，房子像要向后倒。',
        craft: '相机保持水平，镜头上移，墙面与画框平行。',
      },
      insteadOf: ['楼看起来要倒了', '建筑效果图显得很业余', '模型没错，房间看着却是变形的'],
      promptFragment:
        '像用 shift lens 那样取景：相机水平放在约 1.6 米高，俯仰角为零，用投影的垂直平移（偏心视锥）把建筑带进画面，让所有竖线都与画框平行；不要微缩模型式的模糊。',
      imagePrompt:
        '像用 shift lens 那样拍摄：平视视角，相机完全水平，所有竖线笔直并与画面边缘平行，全部清晰，没有微缩效果。',
      triggerHighlight: 'shift lens',
      pitfall:
        '很多人知道的移轴是把街道变成玩具的那种模糊，那是“倾斜”，不是“平移”。平移量太大会拉长楼顶；戏剧化的低角度也许正需要汇聚的墙线。',
    },
    'primary-secondary-tertiary-forms': {
      label: '一级、二级、三级形体',
      summary: '先做大的体块，再做附在上面的中等形体，最后才是细小的表面细节。',
      explanation:
        '雕塑师分三遍做。一级形体是构成剪影的大体块；二级形体是中等大小的形状，说明这个东西是怎么构成的：甲片、褶皱、眉骨、关节；三级形体是细小的表面：鳞片、毛孔、划痕。用代码或 AI 做的模型常常从第一遍直接跳到第三遍：一个光滑的团块，上面盖满噪点。显得廉价，正是因为缺了中间这一层，再加多少细节也补不回来。',
      naiveVsCraft: {
        naive: '光滑的身体上到处都是鳞片和划痕。',
        craft: '甲片、眉骨、颈部褶皱和脚趾，把大形和细纹理连了起来。',
      },
      insteadOf: ['细节很多，看着还是廉价', '像一个光滑的团块加了噪点', '像基本几何体上贴了张贴图'],
      promptFragment:
        '按 primary, secondary and tertiary forms 建模：先定住剪影，再加中等的结构形体，最后只在选定的地方加细节；不要从基本几何体直接跳到表面噪点。',
      imagePrompt:
        '清楚地呈现 primary, secondary and tertiary forms：简洁有力的剪影，说明构造的中等形体，细节只出现在少数选定的位置。',
      triggerHighlight: 'primary, secondary and tertiary forms',
      pitfall:
        '到处都是细节，中等形体又会被盖住。留出安静的区域，在上贴图之前，先用素灰泥检查前两遍。',
    },
    notan: {
      label: '浓淡（Notan）',
      summary: '先把整张画面简化成平的暗块和亮块，只有这个布局成立，才继续往下做。',
      explanation:
        'Notan 是日语里表示明暗平衡的词。画家把它当作计划：在考虑颜色和细节之前，先把每个区域归入暗或亮，再把相邻的同色区域连成几个大形状。如果这张双色小稿已经好看，成品隔着房间能看清，缩成缩略图也能看清；如果它碎成一地，什么颜色都救不了。检查成品也一样：按一个亮度把它切成两半，数数有多少块。',
      naiveVsCraft: {
        naive: '正午的光把景色打碎成几十个小小的暗岛和亮岛。',
        craft: '逆着低垂的太阳，树和岸连成一块暗形，水和天连成一块亮形。',
      },
      insteadOf: ['缩略图里糊成一团', '内容很多，却没有重点', '颜色好看，画面却没力气'],
      promptFragment:
        '从双色 notan 开始：几个大的、连在一起的暗形和亮形，其中一种占主导；再加颜色和细节，不要打散这些色块，并给我看二值化后的版本。',
      imagePrompt:
        '用双色 notan 构图：几个大的、连在一起的暗形对着几个大的亮形，一种明显占主导，缩略图大小也能看清。',
      triggerHighlight: 'notan',
      pitfall:
        '它是动笔之前的计划，不是事后加的滤镜。明暗正好各占一半通常显得不安定，让其中一方赢。',
    },
    'lost-and-found-edges': {
      label: '隐没与显现的边缘',
      summary: '轮廓的一部分融进背景，又在别处出现，由观看者的眼睛把形状补全。',
      explanation:
        '一圈同样清晰的轮廓，看上去像用剪刀剪下来的。画家会在主体和背景明度相同的地方让轮廓消失，又在你该看的地方让它清晰地回来。缺的那一段眼睛会自己补上，人物就处在空间之中，而不是贴在上面。做法是：从侧面打光，让背景的明度和暗面一致。',
      naiveVsCraft: {
        naive: '来自相机方向的光给整个头勾出一圈均匀的边，像一张贴纸。',
        craft: '受光的侧脸清晰，后脑和远侧的肩膀沉进黑暗。',
      },
      insteadOf: ['像剪下来贴上去的', '每个地方都一样锐利', '像贴纸，不像在场景里'],
      promptFragment:
        '使用 lost and found edges：让暗面融进明度相同的背景，把最锐利、对比最强的边缘留在视觉焦点；不要一整圈均匀的边光或描边。',
      imagePrompt:
        '用 lost and found edges 来画：暗面溶进同样深的背景，视觉焦点处的边缘保持锐利明亮。',
      triggerHighlight: 'lost and found edges',
      pitfall:
        '把它留给图片和主视觉。玩家或用户需要立刻找到物体时，要的是完整的轮廓，那是 rim light 的工作。',
    },
    tangents: {
      label: '相切',
      summary: '两条轮廓刚好碰上或对齐，会压平纵深，让本来分开的东西看着连在一起。',
      explanation:
        '一个物体的边缘只是擦到另一个物体的边缘时，眼睛分不清谁在前面，就会把它们粘在一起：灯罩成了帽子，地平线托着一个球。插画师把这叫做 tangent，每张草稿都要找一遍。办法是做出选择：要么明确重叠，要么留出明确的空隙。通常相机往旁边挪一步就够了，因为近处和远处的东西移动的幅度不同。',
      naiveVsCraft: {
        naive: '灯罩正好压在她的头发上，像戴着一顶帽子。',
        craft: '往旁边一步，两者之间露出墙面，房间又有了纵深。',
      },
      insteadOf: ['灯像是从她头上长出来的', '构图哪里不对劲，但我说不上来', '看不出哪个在前面'],
      promptFragment:
        '检查这张构图里的 visual tangents：凡是两条轮廓，或轮廓与画框，刚好碰上或对齐的地方，移动物体或相机，直到它们明确重叠或明确分开；列出你改了哪些。',
      imagePrompt:
        '避免 visual tangents：不要有刚好碰上或对齐的轮廓；每个物体要么明确遮住后面的物体，要么与它和画面边缘明确分开。',
      triggerHighlight: 'visual tangents',
      pitfall:
        '要写“visual tangents”，否则编程智能体会去算三角函数。每次移动相机后都要再看一遍，修好一处可能又冒出一处。',
    },
    counterchange: {
      label: '明暗互换',
      summary: '同一个物体沿着自身长度，从暗背景前的亮变成亮背景前的暗，因此从头到尾都看得清。',
      explanation:
        '高的物体往往跨过两种背景：下面是深色树林，上面是明亮的天空。如果它从上到下明度一样，就必定会在其中一处消失。Counterchange 把明暗对调：背景暗的地方亮，背景亮的地方暗，中间有一段短而柔和的过渡。画家会在场景里找一个理由，比如云的影子。它起到描边的作用，却不用真的画出一条边。',
      naiveVsCraft: {
        naive: '白塔在树林前很清楚，到了灰白的天空里就不见了。',
        craft: '云影让塔顶变暗，塔在树林前和天空前都很清楚。',
      },
      insteadOf: ['主体到一半就不见了', '只好加描边才看得见', '画面很平，全在一个平面上'],
      promptFragment:
        '在主要的竖向形体上使用 counterchange：底部在暗背景前是亮的，顶部在明亮天空前是暗的，中间一段短而柔和的过渡；不要加描边。',
      imagePrompt:
        '使用 counterchange：主体在背景暗的地方亮，在背景亮的地方暗，沿长度只有一段短而柔和的过渡，没有描边。',
      triggerHighlight: 'counterchange',
      pitfall:
        '在这个词旁边把明暗对调写清楚：绘画之外很少有人知道它，在纹章学里它指的是颜色互换的图案。过渡如果落在脸或标志中间，会破坏你真正想展示的东西。',
    },
    hitstop: {
      label: '打击顿帧',
      summary: '攻击命中的瞬间让双方定格几帧，把一拳打在棉花上的感觉变成实打实的重击。',
      explanation:
        '想想棒球棍击中球的那一刹那，世界仿佛停了一瞬。高速挥砍很容易在两帧之间一闪而过，眼睛根本来不及读出“打中了”。顿帧把攻防双方在接触帧定住 3–10 帧再释放击飞，同时保持火花与镜头抖动继续演，瞬间打出力道与阻力。',
      naiveVsCraft: {
        naive: '还没看清刀刃碰到敌人，目标就已经飘飞出去了。',
        craft: '接触瞬间定格蓄力，随后炸开火花与击退，拳拳到肉。',
      },
      insteadOf: ['打击感太轻飘飘', '砍上去像切空气', '攻击没有分量'],
      promptFragment:
        '在命中瞬间加入 4 帧 hitstop（攻防双方 65 ms 定格），同时保持火花特效与阻尼镜头震动正常推进。',
      imagePrompt:
        '定格重击命中的关键帧，呈现锐利张力的 hitstop 姿态、接触闪光、冲击波环与飞溅火花。',
      triggerHighlight: 'hitstop',
      pitfall: '多段持续重叠判定若没去重，会反复重置顿帧计时器把游戏卡死。',
    },
    'coyote-time': {
      label: '土狼时间',
      summary: '跑出悬崖边缘后的零点几秒里依然允许起跳，让平台跳跃手感公平又跟手。',
      explanation:
        '就像动画里跑出悬崖还悬空停了一拍的歪心狼，玩家冲到平台边时经常晚按零点零几秒。没有土狼时间，系统会冷酷地直接判坠落，让人觉得“明明按了怎么没跳”。离地时启动一个约 0.1 秒的宽容计时器并搭配落地前输入缓冲，手感立刻脱胎换骨。',
      naiveVsCraft: {
        naive: '晚按一帧就直直掉坑，玩家满肚子火。',
        craft: '脚刚离崖那一步仍算有效起跳，冲刺跳跃顺畅得像读心。',
      },
      insteadOf: ['跳台边缘老是按不出跳', '跳跃判定太苛刻不公平', '手感发涩不跟手'],
      promptFragment:
        '为平台跳跃加入离地后 100 ms 的 coyote time，并搭配落地前 100 ms 的跳跃输入缓冲。',
      imagePrompt:
        '定格角色跑出平台边缘半步后依然起跳的 coyote time 瞬间，脚跟后方扬起一撮利落的起跳尘土。',
      triggerHighlight: 'coyote time',
      pitfall: '如果是玩家主动起跳离地却错误启动了土狼计时器，就会白送一次穿帮二段跳。',
    },
    mece: {
      label: '不重不漏',
      summary: '把一个整体切开，让每样东西恰好落进一个组：没有重复计算，也没有遗漏。',
      explanation:
        'MECE 的意思是“相互独立，完全穷尽”。想想按年龄定的票价：如果“儿童”到 17 岁为止，“成人”却从 11 岁开始，有些人就有两个价；如果“成人”到 59 岁，“长者”从 67 岁开始，有些人就一个价都没有。做法是：列出所有真实的东西，只选一个问题来切分，给每样东西唯一的位置。最常出错的是把几个问题混在一起：“学生、家长、退休人员”同时问了三件事，所以有孩子的退休人员在两个组里，没孩子的上班族一个组都没有，怎么挪边界都没用。检验办法是画一张“东西 × 组”的表，每行正好一个勾。',
      naiveVsCraft: {
        naive:
          '设置分成“账号、隐私、移动端、高级”：通知放进其中三个都说得通，放不下的全丢进“其他”。',
        craft: '每一层只问一个问题，比如“你想改什么？”，并列出清单，每项设置只有一个位置。',
      },
      insteadOf: [
        '我永远不知道它在哪个菜单里',
        '这些分类像是随便分的',
        '一半都丢进“其他”了',
        '同一个设置放三个地方都行',
      ],
      promptFragment:
        '把这个分组做到 MECE：每一层只用一个切分问题，列出每一项及其唯一位置，写明你发现的每处重叠和遗漏以及怎么解决，不要把剩下的藏进“其他”。',
      triggerHighlight: 'MECE',
      pitfall:
        '只有一个位置，不等于只有一条路：从别处加个链接完全没问题。标签、筛选和情绪本来就可以重叠，别硬塞进格子里。',
    },
    'information-scent': {
      label: '信息气味',
      summary: '链接上的线索，让人在点击之前就能判断想找的东西在不在后面。',
      explanation:
        '人找信息就像动物觅食：跟着最浓的气味走，气味淡了就离开。叫“解决方案”的链接什么味道都没有，访客只能猜、退回来、再猜。“退款与退货”则一看便知。想让气味更浓，先用用户自己的话写下他们最常来做的事，再只看可见的文字，把没有指向自己页面的都改掉，最后在页面开头重复这个承诺。检验办法是首次点击测试：知道目标、只看得到文字的人，第一下就点对。',
      naiveVsCraft: {
        naive: '菜单很整齐：“发现、解决方案、资源、关于”，却没有一个字提到退款。',
        craft: '链接文字直接用后面那个页面的话：“退款与退货”“尺码与保养”。',
      },
      insteadOf: [
        '我得把每个都点一遍才找得到',
        '菜单看着干净，可谁也找不到东西',
        '用户点进去马上就退出来',
      ],
      promptFragment:
        '增强 information scent：针对每个主要用户目标，让正确的链接只看文字就认得出来，把“解决方案”“资源”这类空泛的词换成目标页面里的词，并给我一张“目标 → 首次点击”的表。',
      triggerHighlight: 'information scent',
      pitfall:
        '气味就是承诺。闻着对、打开却是错的页面，比含糊的文字更伤信任；把所有关键词都塞进去，每个链接闻起来就都一样了。',
    },
    'small-multiples': {
      label: '小型重复图',
      summary: '给每一组画同样的一张小图，用同样的刻度，让眼睛比较形状，而不是去解开线团。',
      explanation:
        '线一超过五六条，图就变成一盘意大利面：颜色不够用，读者不停回头看图例。小型重复图给每条线一个自己的小格，画法相同、刻度相同，排成网格。下跌或突起就成了一眼能认出的形状。要做到四点：坐标轴统一，按有意义的顺序排列，名字直接写在格子上而不是放进图例，其他线淡淡地留在背景里。检验办法：同一个数值在每个格子里的高度都一样。',
      naiveVsCraft: {
        naive: '一张图里十六条彩色线，旁边是十六行图例。',
        craft: '十六张小图共用一个刻度，从涨得最多排到跌得最多，每张都写着自己的名字。',
      },
      insteadOf: [
        '这就是一盘意大利面图',
        '我老是要回头看图例',
        '我跟不住自己那条线',
        '图里颜色太多了',
      ],
      promptFragment:
        '把这张图改成 small multiples：每个系列一格，坐标轴完全一致，按变化幅度而不是字母顺序排列，直接标名、不要图例，其他系列淡淡地放在每格背景里。',
      imagePrompt:
        '一页使用 small multiples 的数据版面：安静的网格里是一张张相同的小折线图，刻度一致，每张一条醒目的线，其余的线淡淡地衬在后面。',
      triggerHighlight: 'small multiples',
      pitfall:
        '如果每格各用各的刻度，平线和暴跌看起来会一样，比线团更糟。要精确看两条线的差距，就只把这两条放进一张图。',
    },
    'poka-yoke': {
      label: '防呆设计',
      summary: '把东西做成犯不了错的样子，而不是提醒大家小心。',
      explanation:
        'Poka-yoke 是日语“避免疏忽”的意思，来自丰田的工厂。SIM 卡缺的那个角就是：没有它，卡有四种插法，其中三种是错的，而你要等手机显示没有网络才知道；有了它，方向不对根本插不进去。放到界面里，就是把流程走一遍，列出每种可能的疏忽，再用控件本身去掉它：结束日期不可能早于开始日期，数量到库存为止。剩下的在发生的那一刻就拦住。检验办法：把清单上的每个错误都试着犯一遍。',
      naiveVsCraft: {
        naive: '两个随便填的日期框，提交后弹出红色警告，再加一句“请检查日期”。',
        craft: '一个日期范围选择器，结束日期没法早于开始日期，也就没有错误需要解释。',
      },
      insteadOf: [
        '用户老是填错',
        '我们加了提示，他们还是会犯',
        '有人把结束日期选在开始日期之前',
        '这东西太容易弄坏了',
      ],
      promptFragment:
        '对这个流程做 Poka-yoke：列出可能出现的错误，用控件本身让每一个都不可能发生，只有确实防不住的才用错误提示。',
      triggerHighlight: 'Poka-yoke',
      pitfall:
        '限制稍有不对，就会把真实的人挡在外面：只有一个字的名字，没有街道的地址。只拦绝不可能有效的内容，其余的留一个撤销。',
    },
    'natural-mapping': {
      label: '自然映射',
      summary: '让控件的排布和它们控制的东西一样，谁都不用看标签。',
      explanation:
        '人人都开错过灶眼：灶眼排成方形，旋钮却排成一行，只能看字或者靠记。把四个调光器放在和四盏灯一样的位置，问题就消失了。方向也一样：往上就是更多，左边的面板由左边的控件来管。把控件的排布和它们所改变之物的排布对照一下，再把控件挪到对应的位置，或者直接放在那件东西上。检验又狠又快：遮住标签，看新手第一次能不能弄对。',
      naiveVsCraft: {
        naive: '四个一样的开关整整齐齐排成一行，每个都得贴标签说明是哪盏灯。',
        craft: '四个开关按房间里灯的位置摆放；遮住标签，大家照样按得对。',
      },
      insteadOf: ['我总是开错', '每次都得看标签', '哪个按钮对应哪个面板', '滑块的方向是反的'],
      promptFragment:
        '使用 natural mapping：让控件的位置和方向与它们影响的东西一致，或者直接放在那些东西上，使面板在遮住标签时依然好用。',
      imagePrompt:
        '一块采用 natural mapping 的控制面板：旋钮的排布和它们控制的灯完全一样，不看标签也知道哪个旋钮管哪盏灯。',
      triggerHighlight: 'natural mapping',
      pitfall:
        '很多设置没有位置也没有方向，给“语言”或“货币”硬加空间布局只会让人糊涂。而且不是所有人都从左往右读，面向从右往左的读者要把布局镜像过来。',
    },
    'dark-cockpit': {
      label: '黑暗座舱',
      summary: '一切正常时面板全暗，所以只要有灯亮，就是需要你。',
      explanation:
        '飞行员头顶有几十个按键，正常飞行时几乎全是暗的。没有东西在报告“正常”，所以唯一亮起的那盏灯不可能漏看。大多数看板正好相反：四十个绿勾里混着一个黄灯。先定义每个读数的正常范围，把范围内的颜色、徽标和勾全部去掉，只点亮超出范围的，按紧急程度分级，并给每盏灯配一个操作。屏幕上还要多加一样：监控死了也是暗的，所以要安静地显示上次检查的时间。检验办法：全部输入正常数据，数一数有颜色的元素，答案应该是零。',
      naiveVsCraft: {
        naive: '每个服务都有绿勾，一个黄色警告淹没在四十个里面。',
        craft: '正常的服务只是普通灰字；超出范围的那个是全页唯一的颜色，旁边就有处理按钮。',
      },
      insteadOf: [
        '这个看板像圣诞树',
        '全是绿的，可我还是得一个个检查',
        '我漏看了唯一那个红的',
        '徽标太多了',
      ],
      promptFragment:
        '把这个看板设计成 dark cockpit：正常范围内的读数保持中性、安静，只点亮偏差，按紧急程度分级并各带一个操作，再用一个低调的上次检查时间证明监控还活着。这里说的是警示，不是深色模式。',
      imagePrompt:
        '一块按 dark cockpit 设计的控制面板：一排排相同的按键都没亮，只有需要处理的那一个亮着黄灯。',
      triggerHighlight: 'dark cockpit',
      pitfall:
        '安静只有在大家信得过时才有用。没有上次检查时间，就分不清“一切正常”和“监控挂了”；范围设得太窄，圣诞树又回来了。',
    },
    'make-illegal-states-unrepresentable': {
      label: '让非法状态无法表示',
      summary: '把可能的情况描述得足够准确，让自相矛盾的情况连写都写不出来。',
      explanation:
        '转圈加载叠在报错上面，不是一个偶然的缺陷，而是设计本身允许它出现。它保存着四个独立的开关：加载中、出错、为空、有数据。四个开关有十六种组合，只有四种有意义，迟早会落进另外十二种。把它们换成一个旋钮，每次只指向一个有名字的状态，每个状态只带自己的数据，再给每个状态画一个界面。之后就没什么可修的了，因为坏掉的画面已经无法描述。检验办法：可能的状态数等于设计好的界面数。',
      naiveVsCraft: {
        naive:
          'isLoading、hasError、isEmpty 和 data 各改各的，忘了重置一个，加载圈就留在报错上面。',
        craft:
          '一个状态字段：“加载中”“失败”“为空”或“就绪”；错误信息只在“失败”里有，列表只在“就绪”里有。',
      },
      insteadOf: [
        '加载圈和报错同时出现',
        '还在加载就说没有结果',
        '界面会进入奇怪的状态',
        '同一个毛病修了又修',
      ],
      promptFragment:
        'Make illegal states unrepresentable：把加载、出错、为空和数据这几个独立标志换成一个可辨识联合类型，让每个状态只带自己的数据，并且每个状态只渲染一个设计好的界面。',
      triggerHighlight: 'Make illegal states unrepresentable',
      pitfall:
        '别误删真实存在的情况。“刷新时先显示旧数据”就是真实状态，给它起个名字，而不是把标志加回来。来自外部的数据仍然要在入口处检查。',
    },
    'state-architecture': {
      label: '状态架构',
      summary: '画界面之前，先想清楚产品会有哪些时刻，再给每个时刻一个自己的画面。',
      explanation:
        '一台机器人夜里在割足球场的草。好几个小时它谁都不需要，直到一只刺猬挡在路上，它需要一个答复。多数应用把这两种时刻放在同一个看板上，只改一个小小的词，于是割草机一直站到天亮。排版之前，先列出有哪些时刻：平静，没有事需要你；正在工作；需要你做决定；细看发生过什么。给每个时刻写下最重要的一件事，以及画面上还能放多少别的东西。平静的画面可以几乎是空的。做决定的画面就是一张图、一个问题和几个答案。只有细看的画面可以密。检验方法：把四个画面都弄模糊，并排放着，你应该还能认出哪个是哪个。',
      naiveVsCraft: {
        naive: '所有时刻共用一个看板。割草机遇到刺猬停下，角落里的“工作中”变成了“等待中”。',
        craft:
          '割草机一停，整个屏幕就是那只刺猬、一个问题和两个答案。一切正常时，屏幕上只有一幅安静的球场。',
      },
      insteadOf: [
        '它停了，我都没发现',
        '不管它在干活还是在等我，看起来都一样',
        '每次打开都得先弄清楚现在什么情况',
        '所有东西一直挤在一个屏幕上',
      ],
      promptFragment:
        '先设计 state architecture，再做排版：没有事需要我时的平静、正在工作、需要我做决定、细看，是疏密和重点都不同的四个画面，每个画面只有一件最重要的事。',
      imagePrompt:
        '同一个应用的四个画面并排，展示它的 state architecture：几乎全空的平静画面、正在工作的画面、占满屏幕的一个问题和两个大答案，以及内容密集的历史记录。',
      triggerHighlight: 'state architecture',
      pitfall:
        '四个画面仍然要像同一个产品。名称、字体和主要操作的位置保持不变，变的是占据屏幕的内容。也别给每个小状态都做一个画面：只有当人要做的事不一样时，才值得多一个。',
    },
    'compression-and-release': {
      label: '先收后放',
      summary: '进入大空间之前，先让人穿过一段又低又暗的地方，大空间就会显得格外宏大。',
      explanation:
        '弗兰克·劳埃德·赖特总把入口做得又低又暗，这样后面的客厅就像突然敞开。我们判断大小，靠的是和刚才待过的地方作比较。所以大厅不够震撼时，别动大厅，去缩小它前面的部分：压低天花板，收窄墙面，调暗光线，然后在同一道门槛上把三者一起打开。想检验效果，就画出人每走一步能看到多少空间，曲线应该先下沉，再猛地跃起。',
      naiveVsCraft: {
        naive: '大厅没气势，于是加高加宽，结果还是没气势。',
        craft: '大厅大小不变，起作用的是它前面那段又低又窄又暗的通道。',
      },
      insteadOf: [
        '大厅看起来一点也不大',
        '房间已经加大了，还是不震撼',
        '走到哪里感觉都一样',
        '没有让人惊叹的瞬间',
      ],
      promptFragment:
        '在主空间之前使用 compression and release：先用一段低矮、狭窄、昏暗的通道把它挡住，再在同一道门槛上让高度、宽度和光线一起打开，主空间本身不要加大。',
      imagePrompt:
        '表现 compression and release：前景是低矮、昏暗、狭窄的通道，框出唯一一个明亮的开口，通向又高又宽、洒满阳光的空间，里面有一个很小的人影作为比例参照。',
      triggerHighlight: 'compression and release',
      pitfall:
        '不可能每个大房间都是惊喜，中间要留些平静的路段。在战斗游戏里，让人害怕的也许恰恰是开阔的一侧；通道太长或太挤，只会惹人烦。',
    },
    weenie: {
      label: '引路地标',
      summary: '远远就能看见的地标，把人吸引过去，也让人知道自己在哪里。',
      explanation:
        '这是华特·迪士尼对主街尽头那座城堡的叫法，来自驯犬师在片场用来引狗走位的香肠。人会朝自己看得见的有趣东西走去。给他们一个和周围截然不同的地标，确认从入口和每个路口都能看到它，不用箭头他们也能找到路。途中让它消失一会儿，再在更近的地方出现，到达时再亮出下一个。',
      naiveVsCraft: {
        naive: '每条街都长得一样，只好再叠加箭头、小地图和发光路径。',
        craft: '一座塔明显高出屋顶。每到一个路口，人们抬头一看就知道该往哪边拐。',
      },
      insteadOf: [
        '我老是迷路',
        '不知道接下来该去哪里',
        '地图很大，但没有什么吸引我',
        '我们只好到处放箭头',
      ],
      promptFragment:
        '用 level-design weenie 代替标记来引导人：一个对比鲜明的地标，从入口和每个路口都看得见，途中短暂隐去再在更近处出现，到达时下一个已经在视野里。',
      imagePrompt:
        '围绕一个 level-design weenie 来构图：主路尽头立着一座高大、对比鲜明的地标，明显高出一切，周围保持低矮朴素。',
      triggerHighlight: 'level-design weenie',
      pitfall:
        '两个同样抢眼的地标会互相抵消。地标也只负责把人带到，地方本身得值得走这一趟。请写完整的“level-design weenie”，因为这个词单独用还有别的意思。',
    },
    softlock: {
      label: '软锁死',
      summary: '一切照常运行、照常响应，但目标已经不可能达成。',
      explanation:
        '你从台阶上跳下来，才发现钥匙还在上面。游戏没有崩溃，音乐照放，你想跑多久跳多久都行，却永远赢不了了。要找出这种情况，先列出人能到达的所有状态，再从目标往回走，标出还能通关的那些，剩下没标的就是软锁。同样的检查也适用于结账流程、注册表单或设置页面，不过在那里用这个词，是我们从游戏里借来的。',
      naiveVsCraft: {
        naive: '测试人员走的是设计好的路线，一切正常；玩家换个方向走，就被困住了。',
        craft: '可到达的状态减去还能完成的状态，结果为空：每条死路都有回头路。',
      },
      insteadOf: [
        '我卡住了，只能从头再来',
        '表单不让我继续，也不说为什么',
        '没有崩溃，但已经没什么可做的了',
        '只有刷新页面才能出去',
      ],
      promptFragment:
        '检查这个流程里的每一处 softlock：列出所有已经无法到达目标的可达状态，指出是哪一步造成的，并给每一处加上出路。',
      triggerHighlight: 'softlock',
      pitfall:
        '玩家自己选择并且明白的死路叫失败，只要明确告诉他，失败没有问题。有些游戏社区也用“soft lock”指松散的瞄准锁定，所以用这个词时请先说明意思。',
    },
    'shuffle-bag': {
      label: '洗牌袋随机',
      summary: '随机抽取，抽出的不放回，直到袋子抽空为止，这样运气才让人觉得公平。',
      explanation:
        '每落下一块都掷一次骰子，迟早会有四十块都等不来你要的那一块。这是真正的随机，感觉却像作弊。Shuffle bag 就像一袋棋子：每种放一个，抽到空，重新装满，摇匀。顺序依然出人意料，但坏运气有了上限。如果有七种方块，两个相同方块之间最多隔十二块别的。现在的下落方块游戏就是这样发牌的。',
      naiveVsCraft: {
        naive: '每次抽取都不管上一次，所以同一个音效连放三遍，稀有物品却怎么也不来。',
        craft: '抽出不放回，空了再装满，最长要等多久就能用一个数字说清。',
      },
      insteadOf: [
        '随机肯定有猫腻',
        '同一个音效连着放了三遍',
        '我要的那块好久没出现了',
        '随机播放老是放同一个歌手',
      ],
      promptFragment:
        '用 shuffle bag 代替彼此独立的随机抽取：不放回地抽，空了再装满，并写明任何一项最长可能要等多久。如果连续两次相同会被注意到（比如音效），再避免重新装袋时前后重复。',
      triggerHighlight: 'shuffle bag',
      pitfall:
        '小袋子是可以数出来的：快抽完时，玩家知道还剩什么。介意的话就用更大的袋子；骰子、彩票以及一切涉及钱的地方，请用真正独立的抽取。',
    },
    'spring-damper': {
      label: '弹簧阻尼物理',
      summary: '像拴在真实弹簧上那样自然运动与收尾，不再用死板的固定毫秒倒计时。',
      explanation:
        '拨一下门吸弹簧，它弹动几下自然停稳——没人给它规定“必须在 300 毫秒停下”。弹簧动效同理：调好刚度（快慢）、阻尼（回弹多少）和质量（轻重），就能无缝继承手指滑动的初速度，中途改方向也丝滑无断层。日常 UI 常用响应时间 0.3–0.5 s、阻尼比 0.7–1.0。',
      naiveVsCraft: {
        naive: '抽屉写死 `transition: 300ms ease-in-out`，松手瞬间直接丢掉你的甩动初速度。',
        craft: '利落弹簧（ζ ≈ 0.9，响应 0.35 s）精准接住松手那一刻的速度，自然收停。',
      },
      insteadOf: ['动效太机械像机器人', '动画假假的没弹性', '再丝滑自然一点'],
      promptFragment:
        '用继承实时初速度的 spring-damper physics（响应 0.3–0.5s，阻尼比 ζ 0.75–1.0）驱动界面动效，替代固定时长缓动。',
      imagePrompt:
        '用 spring-damper physics 驱动界面面板运动，呈现有机顺畅的加速、干脆利落的收尾，告别机械定速停顿。',
      triggerHighlight: 'spring-damper physics',
      pitfall:
        '普通菜单和轻提示动不动就加 Q 弹过冲很快会显得像儿童玩具，明显回弹只留给可直接拖拽甩动的元素。',
    },
    'interruptible-transitions': {
      label: '可打断过渡',
      summary: '动画飞到一半随时能被你截住、反向或改道，绝不闪跳也不锁死点击。',
      explanation:
        '有没有试过关抽屉关到一半突然反悔再点一下，结果界面先僵住或者瞬间闪回起点？手推真抽屉时，你随时能半路拉回来。固定时长动画往往锁死交互或把速度清零，而可打断动效读取元素此刻的位置和速度，靠弹簧丝滑转向新目标。',
      naiveVsCraft: {
        naive: '菜单展开的 300 ms 里点不动，快速连点直接闪现跳帧。',
        craft: '每次点击都从当前实时位置和速度重定目标，狂点切换依旧丝滑如水。',
      },
      insteadOf: ['点快了动画就抽风闪跳', '动画播完前点不动很卡顿', '中途打断会突然归零'],
      promptFragment:
        '所有界面切换全部采用保留速度的弹簧 interruptible motion，彻底抛弃不可打断的固定时长动画。',
      imagePrompt:
        '展现界面卡片处于丝滑 interruptible motion 中的连贯姿态，弹簧响应灵敏且运动方向衔接自然。',
      triggerHighlight: 'interruptible motion',
      pitfall:
        '普通 CSS transition 虽然能反向，但会丢失当前速度，而 `@keyframes` 更是直接从头重播——请用弹簧或带速度追踪的 WAAPI。',
    },
    hysteresis: {
      label: '迟滞 / 双阈值防抖',
      summary: '用“高阈值触发、低阈值退出”两道门坎，彻底根治边界上的疯狂闪烁抽搐。',
      explanation:
        '家里设到 20 °C 的恒温器绝不会每秒咔哒开关一次——它降到 19.5° 才开机，升到 20.5° 才停机，中间那 1° 缓冲带就是迟滞。UI 里吸顶导航如果在 scrollY > 80 缩起、< 80 展开，滚动停在 80 px 附近就会疯狂抽搐。拆成两个错开阈值（再加悬停宽容时间），状态立刻稳如磐石。',
      naiveVsCraft: {
        naive: '吸顶栏在 scrollY > 80 变窄、< 80 变宽，滚到 80 px 附近原地鬼畜抖动。',
        craft: '滚过 120 px 才缩起，回到 40 px 以下才展开；子菜单配 300 ms 宽容期与鼠标安全三角。',
      },
      insteadOf: ['悬停边缘一直狂闪', '吸顶栏滚到这里就抽搐', '鼠标移向子菜单还没到就关了'],
      promptFragment:
        '用 hysteresis 稳定所有边界状态：把进入与退出阈值拉开超过输入抖动幅度，并配 120 ms 悬停意图与 300 ms 离开宽容。',
      imagePrompt: '展示受 hysteresis 控制的沉稳界面切换，面对边界抖动依然冷静利落，零神经质闪烁。',
      triggerHighlight: 'hysteresis',
      pitfall: '上下阈值拉得太宽会让界面显得迟钝发黏——缓冲带只要刚好吞掉真实抖动幅度就行。',
    },
    twinning: {
      label: '双胞胎动作',
      summary: '两条手臂或几个元素在同一时刻做同样的动作，看起来很机械。',
      explanation:
        '高兴地举起双臂，把自己拍下来看看：一只先到，一只举得稍高，头偏向一边。在代码里把一只手臂镜像给另一只，喜悦就成了一台正在打开的机器。动画师把这个毛病叫 twinning，它不只出在时间上，也出在姿势上。选定带头的一侧，让另一侧晚几帧出发，并停在稍微不同的形状上。每秒 24 帧时，差三帧就足够了。',
      naiveVsCraft: {
        naive: '左臂就是把右臂的符号反过来：同时开始，同时停下，角度也一样。',
        craft: '一只手臂带头，另一只晚几帧开始、晚几帧停下，最后的姿势也不同。',
      },
      insteadOf: ['角色动起来像机器人', '角色很僵硬', '所有东西同时在动', '看起来像橱窗模特'],
      promptFragment:
        '去掉 twinning：除非有意对称，任何两个肢体或元素都不能同时共用姿势、起始帧和结束帧；选定带头的一方，其余错开几帧。',
      imagePrompt:
        '让人物的姿势没有 twinning：两臂高度和角度不同，重心落在一条腿上，肩膀和髋部朝相反方向倾斜，头微微转向一侧。',
      triggerHighlight: 'twinning',
      pitfall:
        '想表现力量或仪式感时，对称是对的：两拳砸在桌上、敬礼、合唱团。延迟太多，第二只手臂又会像被忘在了那里。',
    },
    'moving-hold': {
      label: '活的停顿',
      summary: '角色停下时仍然保持极轻微的动作，因为完全定住的形象立刻就显得没有生命。',
      explanation:
        '一张猫的照片和一只坐着不动的猫，谁都分得清。真猫会呼吸，会眨眼，耳朵从来不会彻底安静。代码里的角色一到达姿势，曲线就变平，它也就成了照片。Moving hold 会稍稍越过目标姿势，再回来，然后留下一点你很难指出来的漂移，加上眨眼和视线的细小变化。做坏的方式有两种：什么都不动，那是雕像；动得太多，那是在水下。',
      naiveVsCraft: {
        naive: '姿势曲线以零速度结束，整整两秒每一帧都一模一样。',
        craft: '稍微过头，回稳，然后是大约一个像素的漂移，加上呼吸和有神的眼睛。',
      },
      insteadOf: [
        '一停下来就像死了',
        '角色在两个动作之间定住',
        '它飘来飘去，像在水下',
        '待机时像暂停的视频',
      ],
      promptFragment:
        '给每个保持的姿势加上 moving hold：略微过头，回稳，然后保持几乎看不出的漂移，伴随呼吸、眨眼和细小的视线变化，不出现相同的帧，也不要飘浮般的晃动。',
      imagePrompt:
        '让静止的角色带着 moving hold：到达姿势，稳下来，然后极轻微地呼吸、眨眼、移动视线，姿势保持清晰，镜头固定不动。',
      triggerHighlight: 'moving hold',
      pitfall:
        '这是给人和动物用的，面板和按钮应该彻底停稳。突然完全定格也可以是个好笑点，只要是故意的。',
    },
    'sidechain-ducking': {
      label: '侧链闪避',
      summary: '人声或关键音效一响，背景音乐自动温柔压低让路，说完再自然回升。',
      explanation:
        '就像电台主播一开口，背景乐自动轻下去、停顿间又缓缓升回来。挂在音乐总线上的压缩器“偷听”人声轨道，一旦对白超过阈值就顺滑拉低音乐音量，由启动（attack）和释放（release）时间控制压低与回弹的呼吸感，音乐既不抢戏也不会生硬切断。',
      naiveVsCraft: {
        naive: '音乐和人声定死音量：要么对白被高潮配乐淹没，要么音乐调小到像没放。',
        craft:
          '对白触发音乐与环境总线 3–6 dB 闪避，约 20 ms 启动、300–600 ms 释放，字字清晰且配乐有呼吸感。',
      },
      insteadOf: ['背景音乐把人声盖住了', '听不清角色在说什么', '声音挤在一起发闷'],
      promptFragment:
        '在音乐与环境音总线挂载连续包络跟随的 sidechain ducking，配合短前瞻与主总线余量限幅，确保对白与重击永远清晰透出。',
      imagePrompt:
        '可视化录音棚级 sidechain ducking：人声包络实时在音乐波形上利落压出平滑的动态让位凹槽。',
      triggerHighlight: 'sidechain ducking',
      pitfall:
        '压得太狠或释放太快，音乐会跟着每个字一抽一抽地“抽气”；压低幅度要克制，释放时间要盖住词间短停顿。',
    },
    'audio-occlusion': {
      label: '音频遮蔽',
      summary: '隔着墙的声音不只是变小，更会滤掉清脆高频变得沉闷低沉，空间感立现。',
      explanation:
        '隔壁开派对传过墙来的永远是咚咚低音，歌词早就听不清了——墙体能轻易透射低频，却会大幅吸收高频。音频遮蔽从听者向声源发射射线，一旦被墙挡住，就按墙体材质与厚度平滑拉低低通滤波器截止频率并微降音量，直达声与混响同步处理。',
      naiveVsCraft: {
        naive: '隔着墙只简单把音量减 6 dB，声音照样清脆得像人就站在屋里。',
        craft:
          '低通截止频随墙厚从 20 kHz 平滑滑落到约 800 Hz 并微调增益，移动时 50–150 ms 顺滑过渡。',
      },
      insteadOf: ['隔着墙的声音太假', '墙后敌人听起来像就在屋里', '只是变小声但一点都不闷'],
      promptFragment:
        '实现带边缘衍射的连续局部 audio occlusion，随障碍厚度平滑拉低低通滤波截止频率并衰减混响反射。',
      imagePrompt:
        '图解建筑空间中的 audio occlusion：明亮声波撞上混凝土墙后，高频被吸收，穿墙而出变为低沉闷响。',
      triggerHighlight: 'audio occlusion',
      pitfall:
        '千万别只靠单条射线硬切开关，薄门框和栏杆会让声音忽闷忽亮狂闪；请多射线采样并保留必要玩法听觉线索。',
    },
    worldizing: {
      label: '让声音进入场景',
      summary: '让干净的录音听起来真的在场景里播放，就从那台收音机、在那个房间里传出来。',
      explanation:
        '拍《美国风情画》时，沃尔特·默奇和乔治·卢卡斯在院子里用扬声器播放歌曲，一边绕着走一边重新录音，让音乐属于那条街。这就是 worldizing。在软件里，先说清是什么在发声、它在什么地方，只保留那个小喇叭放得出的频段，再把结果与房间的脉冲响应做卷积；等音乐接管画面时，再慢慢混回干净的录音。讲究的人至今仍会到现场重录。',
      naiveVsCraft: {
        naive: '录音室版本直接铺在画面上，或者加一层大厅混响，糊成一片。',
        craft: '先是喇叭，再是房间，最后是距离。闭上眼睛也能说出是什么在播放、地方有多大。',
      },
      insteadOf: [
        '音乐像是贴上去的',
        '收音机听起来不像在房间里',
        '太干净了，像素材库里的音乐',
        '我加了混响，结果只是变糊了',
      ],
      promptFragment:
        '对场景内的音乐使用 worldizing：把频段限制在播放它的设备所能发出的范围，与那个房间的脉冲响应做卷积，按距离设定直达声与反射声的比例，音乐转为配乐时再淡入干净的混音。',
      triggerHighlight: 'worldizing',
      pitfall:
        '只加混响不算 worldizing。跳过喇叭这一步，得到的是山洞里的录音室版本。它和 audio occlusion 也不是一回事，后者讲的是中间隔着一堵墙。',
    },
  },
  specimens: {
    'studio3d-motivated-lighting': {
      title: '动机布光',
      subtitle: '所有高光与阴影都明确指向那盏黄铜台灯，空间纵深与氛围瞬间立住。',
      physicsNote:
        '光线步进 SDF 实景：一盏 2700 K 黑体台灯作为唯一主光，带平方反比衰减与柔和面阴影，对比无源平铺环境光。',
      beforeLabel: '没有来源的光',
      afterLabel: '来自台灯的光',
      sliderLabels: { a: '台灯色温', b: '台灯亮度' },
    },
    'studio3d-rim-light': {
      title: '轮廓光 / 逆光',
      subtitle: '沿着轮廓追踪那道暖金亮边——只需一盏背光，就能把暗色主体利落地托出来。',
      physicsNote: '主体后方逆光源：亮边强度遵循受光照方向遮罩的菲涅尔掠射项 (1 − N·V)^k。',
      beforeLabel: '光从正面来',
      afterLabel: '光从背后来',
      sliderLabels: { a: '轮廓光强度', b: '背光角度' },
    },
    'studio3d-volumetric-fog': {
      title: '体积雾',
      subtitle: '看湿润空气托住斜射光束，远处廊柱在薄雾里层层退远。',
      physicsNote:
        '柱廊内的单次散射体积积分：比尔–朗伯透射率 + Henyey–Greenstein 相位函数与解析柱体阴影。',
      beforeLabel: '干净的空气',
      afterLabel: '雾里的光',
      sliderLabels: { a: '雾气浓度', b: '太阳角度' },
    },
    'studio3d-gobos': {
      title: '遮光片光斑',
      subtitle: '看斑驳树影如何打散空旷墙面，顺便暗示出镜头之外的真实世界。',
      physicsNote: '沿日光方向投射的光空间树冠遮罩；半影宽度随遮挡物到受光面距离增大而自然柔化。',
      beforeLabel: '光秃窗光',
      afterLabel: '树影光斑',
      sliderLabels: { a: '树冠密度', b: '边缘柔度' },
    },
    'studio3d-color-bleeding': {
      title: '溢色 / 环境色反光',
      subtitle: '盯住白色半身像的背光脸颊——受晒陶红墙面的弹射光把它温柔染暖。',
      physicsNote:
        '单跳漫反射传递：红墙辐射亮度 × 反照率 × 形状因子染暖暗面脸颊；“之前”则替换为死灰环境光。',
      beforeLabel: '灰色的阴影',
      afterLabel: '墙面映来的红',
      sliderLabels: { a: '反光强度', b: '墙面饱和度' },
    },
    'studio3d-contact-shadows': {
      title: '接触阴影',
      subtitle: '紧盯马克杯底与桌面相接的那一条细黑缝——正是它把杯子的重量稳稳压在桌上。',
      physicsNote:
        '在杯底附近朝面光源做短距接触光线步进，对比因偏移（bias）导致物体悬浮的传统阴影贴图。',
      beforeLabel: '阴影离开了底部',
      afterLabel: '阴影紧贴底部',
      sliderLabels: { a: '接触紧实度', b: '主光角度' },
    },
    'studio3d-bevel-edges': {
      title: '倒角与圆角边缘',
      subtitle: '沿着两个深色块体的棱边看——倒角上纤细的高光亮线瞬间让硬表面显得沉实精密。',
      physicsNote: '可变倒角半径的圆角方块 SDF：曲面法线接住了数学 90° 直角永远反射不到的高光。',
      beforeLabel: '锐利直角',
      afterLabel: '圆润倒角',
      sliderLabels: { a: '倒角半径', b: '扫光角度' },
    },
    'studio3d-microfacet-roughness': {
      title: '微表面粗糙度',
      subtitle: '看机加工金属拨盘边缘高光清脆锐利，而相邻皮革握把则是宽广柔和的绒面光泽。',
      physicsNote:
        '各向异性 GGX（Trowbridge–Reitz）配高度相关 Smith 遮蔽与分材质粗糙度，对比全模型统一光滑度。',
      beforeLabel: '处处一样亮',
      afterLabel: '每种材质各有光泽',
      sliderLabels: { a: '粗糙度对比', b: '影棚旋转' },
    },
    'studio3d-specular-occlusion': {
      title: '高光遮蔽',
      subtitle: '往深陷的机械凹槽里看——真实缝隙会挡住明亮天空反射，不再莫名发亮。',
      physicsNote: '锥体可见性高光遮蔽：反射瓣受腔体深度遮罩，凹槽内部不再错误映出头顶亮天。',
      beforeLabel: '缝里映着天空',
      afterLabel: '缝里是暗的',
      sliderLabels: { a: '凹槽深度', b: '遮蔽强度' },
    },
    'studio3d-edge-wear': {
      title: '曲率边缘磨损',
      subtitle: '细微银色掉漆只出现在暴露棱线与锁扣处，平展凹陷的漆面依然干干净净。',
      physicsNote: '由有向距离场的离散拉普拉斯算子驱动曲率：凸出棱边掉漆露钢，凹面保留原漆。',
      beforeLabel: '全新出厂漆',
      afterLabel: '棱边露底钢',
      sliderLabels: { a: '磨损程度', b: '掉漆颗粒度' },
    },
    'studio3d-height-stratified-wear': {
      title: '高度分层磨损',
      subtitle:
        '对比满墙均匀脏迹噪点，与遵循重力的高度分层：潮暗墙脚、开关旁人手磨亮的柔光带，以及檐口下的纵向流痕。',
      physicsNote:
        '基于世界空间高度的遮罩，在墙脚溅水区、人手触碰抛光区与挑檐滴水区分别调制反照率与 GGX 粗糙度。',
      beforeLabel: '到处一样脏',
      afterLabel: '脏迹随高度变化',
      sliderLabels: { a: '风化年限', b: '光照角度' },
    },
    'studio3d-macro-waviness': {
      title: '宏观微起伏与掠射光',
      subtitle:
        '让低角度掠射光斜扫墙面与玻璃板——宽广柔和的法线微浪瞬间打破数学多边形的冰冷平直感。',
      physicsNote:
        '低频多倍频高度场梯度使表面法线微倾约 0.5–1.5°，在低掠射入射角（N·L → 0）下自然放大明暗反差。',
      beforeLabel: '完全平整',
      afterLabel: '略有起伏',
      sliderLabels: { a: '起伏幅度', b: '掠射角度' },
    },
    'fresnel-brdf': {
      title: '菲涅尔与微表面粗糙度',
      subtitle: '垂直看水面能见底，平望天际线则变明镜。真实材质都遵循它——缺了它 3D 就像廉价塑料。',
      physicsNote: 'Schlick 公式：F(θ) = F0 + (1 − F0)(1 − cos θ)^5，结合 GGX 法线分布刻画粗糙度。',
      beforeLabel: '每个角度都一样',
      afterLabel: '低角度像镜子',
      sliderLabels: { a: '折射率 (IOR)', b: '表面光泽' },
    },
    'tonemapping-hdr': {
      title: 'HDR 色调映射',
      subtitle: '防止烈日和强灯过曝成难看的死白补丁——像真实电影胶片一样保住高光色彩与层次。',
      physicsNote: '在线性场景辐射度上应用 2^EV 曝光，再对比硬裁切、Reinhard 与 ACES 拟合曲线。',
      beforeLabel: '亮处一片死白',
      afterLabel: '亮处保留细节',
      sliderLabels: { a: '曝光', b: '灯光功率' },
    },
    'subsurface-scattering': {
      title: '次表面散射 (SSS)',
      subtitle: '让光线穿过皮肤、树叶和蜡烛薄边透出暖光，不再像死板的灰石头那样一口弹回。',
      physicsNote: '包裹漫反射 + 比尔–朗伯厚度透射 exp(−d·σ)，并按逆光视线对齐度加权。',
      beforeLabel: '像粉笔',
      afterLabel: '像蜡',
      sliderLabels: { a: '散射深度', b: '背光强度' },
    },
    'depth-of-field': {
      title: '景深与散景 (Bokeh)',
      subtitle: '主体锐利如刀，前后景灯光柔和融成相机散景圆斑——瞬间甩掉全屏清晰假 CG 味。',
      physicsNote: '薄透镜弥散圆公式 CoC ∝ (f² / N) · |z − z_f| / (z · (z_f − f))。',
      beforeLabel: '处处清晰',
      afterLabel: '背景虚化',
      sliderLabels: { a: '对焦距离', b: '光圈' },
    },
    'studio3d-negative-fill': {
      title: '负补光',
      subtitle: '把黑旗拖向脸部。暗面沉下去，亮面留在原处。',
      physicsNote:
        '石膏上的照度是估算值：窗户的形状因子（地平线处取近似）+ 按方向加权的六面浅色墙的光 − 被黑旗挡住的部分。测光在两边脸颊各取一点比较：log2(亮 / 暗)。',
      beforeLabel: '白墙填满阴影',
      afterLabel: '黑旗吸掉反射光',
      sliderLabels: { a: '黑旗到脸颊', b: '暗面脸颊低于亮面的档数' },
    },
    'studio3d-family-of-angles': {
      title: '角度族',
      subtitle: '沿弧线拖动柔光箱。柠檬一直是亮的，刀刃只有在橙色楔形里才会亮起来。',
      physicsNote:
        '光线从相机出发，在略微内凹的刀刃上反射（r = d − 2(d·n)n），要么射中柔光箱，要么错过。左边的画面和侧视图用的是同一套几何。',
      beforeLabel: '灯在区域之外',
      afterLabel: '灯填满区域',
      sliderLabels: { a: '柔光箱角度', b: '刀刃上映出柔光箱的比例' },
    },
    'studio3d-shift-lens': {
      title: '移轴镜头',
      subtitle: '从“仰拍”拖到“平移”。屋顶在画面里的位置不变，房子慢慢站直。',
      physicsNote:
        '相机俯仰角 θ 与视锥垂直偏移 s 此消彼长，由 tan(α − θ) = f·(y + s) 让屋顶保持在同一高度。倾斜角在房屋转角的投影上测量。',
      beforeLabel: '相机仰起',
      afterLabel: '相机水平，镜头上移',
      sliderLabels: { a: '从仰拍到平移', b: '墙面倾斜' },
    },
    'studio3d-forms': {
      title: '一级、二级、三级形体',
      subtitle: '拖动中等形体，让它们出现和消失。再把细节拉到零：这只陆龟依然立得住。',
      physicsNote:
        '同一个距离场由三种尺度构成：身体体块；甲片、褶皱和脚趾；生长纹、鳞片和颗粒。每个滑块缩放其中一种，剪影、法线和阴影都会重新计算。',
      beforeLabel: '大形加细节',
      afterLabel: '加入中等形体',
      sliderLabels: { a: '中等形体', b: '细小细节' },
    },
    'studio3d-notan': {
      title: '浓淡（Notan）',
      subtitle: '把太阳从正午拖到傍晚。右边是同一景色的双色版本：碎块变成几个大形状。',
      physicsNote:
        '每一帧都会测量：逐像素亮度，用大津法阈值一分为二，再数出面积超过画面 0.04 % 的连通暗区和亮区。',
      beforeLabel: '正午，太阳在身后',
      afterLabel: '低垂的太阳在前方',
      sliderLabels: { a: '太阳', b: '分离的暗块与亮块' },
    },
    'studio3d-lost-and-found-edges': {
      title: '隐没与显现的边缘',
      subtitle: '让灯绕着头转。右边线条的粗细就是边缘的强弱，边缘消失的地方线也断开。',
      physicsNote:
        '剪影取自渲染出来的画面。在每一点上比较轮廓内侧和外侧的明度，两者之差就是线条的粗细。',
      beforeLabel: '光从相机方向来',
      afterLabel: '光从侧面来',
      sliderLabels: { a: '灯绕头的角度', b: '消失的轮廓' },
    },
    'studio3d-tangents': {
      title: '相切',
      subtitle:
        '把相机往旁边拖。两条轮廓贴着走、既没有明确空隙也没有明确重叠的地方，会出现橙色标记。',
      physicsNote:
        '头、灯和画框分别描出轮廓，被挡住的部分也算。两条轮廓在一段距离内方向一致、相隔只有几个像素，就算一次相切。',
      beforeLabel: '灯戴在她头上',
      afterLabel: '灯立在她身后',
      sliderLabels: { a: '相机向侧面移动', b: '刚好碰上的轮廓' },
    },
    'studio3d-counterchange': {
      title: '明暗互换',
      subtitle: '沿着塔上下拖动云影的边缘。橙色标出塔与背后明度相同的高度。',
      physicsNote:
        '对画面的每一行，画出塔的平均明度和紧邻背景的明度。两条线相差不到 0.12 的地方，塔就看不清了。',
      beforeLabel: '从下到上都是白的',
      afterLabel: '下亮上暗',
      sliderLabels: { a: '云影的边缘', b: '融进背景的塔身' },
    },
    'bloom-hdr': {
      title: 'HDR 辉光与阈值',
      subtitle: '只让真正高能量的灯泡、太阳和霓虹向外泛出镜头柔光，而不是像涂了层白漆。',
      physicsNote:
        '这个实验只取 HDR 中高于 1.0 的光做金字塔模糊，默认散开其中的 42%，好让光晕容易看清。符合物理的辉光没有阈值，只散开全部光线的 3–6%。',
    },
    'pcss-contact-shadows': {
      title: 'PCF 对比 PCSS 与接触硬化',
      subtitle: '真实影子在物体贴地处锐利如刀，拉得越远越柔和散开。',
      physicsNote:
        '半影宽度 w = (d_receiver − d_blocker) · w_light / d_blocker（相似三角形原理）。',
      beforeLabel: '处处一样模糊',
      afterLabel: '近处清晰，远处柔和',
      sliderLabels: { a: '太阳半径', b: '悬空高度' },
    },
    'ambient-occlusion': {
      title: '环境遮蔽 (GTAO)',
      subtitle: '在墙角和物体底部添上柔和暗影，让箱子、双脚和家具稳稳落地不再悬浮。',
      physicsNote: '基于地平线的半球可见性积分，仅压暗环境间接光。',
      beforeLabel: '角落没有阴影',
      afterLabel: '角落有阴影',
      sliderLabels: { a: 'AO 半径', b: 'AO 强度' },
    },
    'bounce-gi': {
      title: '多跳 GI 与溢色',
      subtitle: '光线撞到第一面墙不会停下——它在屋里来回弹射，顺便把附近白面染上墙面颜色。',
      physicsNote: '辐射度方程：B_i = E_i + ρ_i Σ_j F_ij B_j，按形状因子 F_ij 逐跳迭代。',
      beforeLabel: '只有直射光',
      afterLabel: '加上反弹的光',
      sliderLabels: { a: '弹射次数', b: '太阳角度' },
    },
    'kelvin-lighting': {
      title: '开尔文色温与动机布光',
      subtitle: '把暖黄室内灯和冷蓝天光混在一个画面里，深度、氛围和时刻感瞬间到位。',
      physicsNote: '普朗克黑体辐射光谱对 CIE 1931 配色函数积分 → 线性 sRGB。',
      beforeLabel: '一种白光',
      afterLabel: '暖灯，冷窗',
      sliderLabels: { a: '主灯光', b: '窗外天光' },
    },
    'pom-parallax': {
      title: 'POM 视差遮蔽对比平面法线',
      subtitle: '普通砖墙贴图斜看像贴纸；视差遮蔽随镜头偏移像素，让砖块和深缝真有立体遮挡。',
      physicsNote: '在切线空间沿视线向量 V 步进高度场，直至 h(uv) ≥ 光线深度。',
      beforeLabel: '平面上画的石头',
      afterLabel: '石头凸出来',
      sliderLabels: { a: '凹凸深度', b: '光线角度' },
    },
    'gerstner-waves': {
      title: '盖斯特纳波浪',
      subtitle: '真实海浪聚拢成尖挺浪峰、拉开宽阔浪谷，不再像平滑卡通正弦波那样上下滚动。',
      physicsNote: '3 组波矢的次摆线位移 (x, y, z) 叠加，遵循深水色散关系 ω² = g·k。',
      beforeLabel: '单一平滑的波纹',
      afterLabel: '交错的海浪',
      sliderLabels: { a: '波浪陡度', b: '太阳高度角' },
    },
    'concentric-radius': {
      title: '同心圆角',
      subtitle: '嵌套圆角给同样半径会在拐角鼓包；减去内边距后两条圆弧同心，缝隙处处等宽。',
      physicsNote:
        'r_inner = max(0, r_outer − padding)。只有两弧同心时，斜角缝隙 Δ 才严格等于内边距。',
    },
    'tonal-layering': {
      title: '明度分层',
      subtitle: '对比粗边框重阴影的卡片套卡片，与仅靠 1 px 细线隔开的三层沉稳明度台阶。',
      physicsNote:
        '表面台阶按 OKLCH 转换后的 CIE L* 差值度量；边缘对比度由细线叠加各层透明合成得出。',
    },
    'dark-elevation': {
      title: '暗色模式层级',
      subtitle: '对比纯黑死洞配刺眼纯白字，与深墨底、越高越亮以及顶边微光棱线的精致暗色层次。',
      physicsNote:
        '由相对亮度 Y 实时计算层级差 ΔL* 与棱线差 ΔL*；文字光晕风险随正文背景对比度上升。',
    },
    'tabular-numerals': {
      title: '等宽数字',
      subtitle: '比例数字跳动时小数点一路晃动；切到等宽数字，整列数据瞬间锁死纹丝不动。',
      physicsNote:
        '用 Canvas measureText 实时测量字形步进：对比比例字宽与固定 tnum 步进，Δx 即每帧小数点偏移。',
    },
    'fitts-target': {
      title: '菲茨定律',
      subtitle: '对比拥挤细小的工具栏图标，与宽裕热区且将危险操作拉开安全距离的顺手布局。',
      physicsNote: '按指针距离 D 与有效目标宽度 W 实时计算操作难度指数 ID = log₂(D / W + 1) bits。',
    },
    'optical-alignment': {
      title: '视觉对齐对比几何对齐',
      subtitle: '按数值居中的播放 ▶ 图标看着明显偏左——朝重心微推一点，人眼立刻觉得正中靶心。',
      physicsNote: '按面积质心补偿偏移：三角形质心位于距底边 1/3 处，而非外接框几何中心。',
    },
    'squint-hierarchy': {
      title: '视觉层级与眯眼测试',
      subtitle: '把屏幕模糊到像眯起眼看：这时候还能跳出来的东西，才是用户真正会第一眼看到的。',
      physicsNote: '用高斯模糊 σ 模拟眯眼：细节消失，只剩大小和对比。',
    },
    'type-measure-rhythm': {
      title: '行宽与垂直韵律',
      subtitle: '把行宽稳在舒服的阅读长度并贴合均匀基线节奏，眼睛扫读换行绝不迷路。',
      physicsNote: '实时排版度量：由实测字形宽度计算每行字符数，行高吸附至基线网格。',
    },
    'apca-contrast': {
      title: 'APCA 对比 WCAG 对比度',
      subtitle: '老标准会放行黑底上几乎看不清的灰字；APCA 按人眼真实阅读感受精准打分。',
      physicsNote: '基于 sRGB 亮度 Y 的 APCA-W3 Lc 极性指数（浅底 0.56/0.57，深底 0.65/0.62）。',
    },
    'oklch-color': {
      title: 'OKLCH 对比 HSL 均匀度',
      subtitle: '在 HSL 里同样亮度的黄和蓝亮暗悬殊；在 OKLCH 里同样数值就真的同样亮。',
      physicsNote: 'OKLCH → OKLab → LMS → 线性 sRGB，并与实测相对亮度 Y 逐一核验感知均匀度。',
    },
    'modular-assets': {
      title: '模块化资产与网格套件',
      subtitle: '像关卡美术界的乐高：墙、地板和转角共守一套网格，严丝合缝拼出整栋建筑。',
      physicsNote: '共享 2 的幂次模数（4 m）+ 格点轴心，彻底消除拼接漏缝与重叠闪烁（Z-fighting）。',
      beforeLabel: '部件对不齐',
      afterLabel: '全在同一网格上',
      sliderLabels: { a: '太阳方向', b: '石材变化' },
    },
    'hitstop-trauma': {
      title: '顿帧与镜头创伤',
      subtitle: '命中瞬间定格几帧再叠加镜头震动，让挥拳从打空气变成实打实的重击。',
      physicsNote: '震幅 = maxOffset · trauma² · noise(t)；创伤值线性衰减；顿帧期间 Δt 置 0。',
    },
    'coyote-buffer': {
      title: '土狼时间与输入缓冲',
      subtitle: '跑出崖边零点几秒仍能起跳，落地前抢按也能记住——系统绝不吞你的操作。',
      physicsNote:
        '固定 60 Hz 步进：满足 t − t_leftGround ≤ coyote 或 t_land − t_press ≤ buffer 即判定起跳有效。',
    },
    'mece-floor': {
      title: '没有缝的地板',
      subtitle: '拖动“成人”地板：两块重叠的地方要付两次钱，没有地板的地方人会掉下去。',
      physicsNote:
        '每次移动都会拿每个人和每个组比对；脚下地板的高度就是他所属的组数，剩下的交给重力。',
    },
    'information-scent': {
      title: '跟着气味走',
      subtitle: '有人想退款。看看标签含糊和标签清楚时，各要绕多远。',
      physicsNote:
        '用一张手工编写的小词表，以余弦相似度给每个标签和目标打分；指针先打开气味最强的，再依次往下，直到找到退款。',
    },
    'small-multiples': {
      title: '拆开意大利面',
      subtitle: '把一张乱作一团的图拉开，直到每条线都有自己的格子，刻度相同。',
      physicsNote:
        '两种画法用的是同一组虚构销售额：图框移动时，每条线的数值和共用刻度都不变；小图按最初几个月到最后几个月的变化排序。',
    },
    'poka-yoke-sim': {
      title: '缺掉的一角',
      subtitle: '先把卡反着插进去，再剪掉一个角，重犯同样的错试试。',
      physicsNote: '对四种拿卡方式，都用精确的多边形包含来判断卡的轮廓能否放进卡托。',
    },
    'natural-mapping': {
      title: '是哪个开关？',
      subtitle: '没有标签，打开画圈的那盏灯：先用排成一行的开关，再用和灯摆得一样的开关。',
      physicsNote:
        '每盏灯按平方反比发光，并带有家具的柔和阴影；第二种布局里，每个开关的位置由它那盏灯的位置决定。',
    },
    'dark-cockpit': {
      title: '一盏灯，一个问题',
      subtitle: '在同一块面板上拖动分界线：一边全部亮着，另一边只有故障亮着。',
      physicsNote: '三十二路带噪声的信号每秒多次与各自的上下限比对；故障灯只由比对结果点亮。',
    },
    'illegal-states': {
      title: '四个开关，还是一个旋钮',
      subtitle: '四个开关能让同一页面同时加载、报错又显示订单；一个只有四个档位的滑块做不到。',
      physicsNote:
        '两个页面用的是同一段代码：每个开着的状态各画一层。开关能组合出十六种情况，滑块只能停在有意义的四种。',
    },
    'state-architecture': {
      title: '同一个夜晚，两个应用',
      subtitle: '机器人割着草，直到刺猬挡在路上：一个应用只换了一个词，另一个换了整个屏幕。',
      physicsNote:
        '两个应用读的是同一个模拟的夜晚：路线、已割比例、电量和时钟。条纹的深浅取决于割草机行驶的方向，和真正的球场一样。',
    },
    'compression-release': {
      title: '大厅前的通道',
      subtitle: '穿过低矮的通道，大厅豁然敞开。从高高的通道进去，同一个大厅就平平无奇。',
      physicsNote:
        'CPU 光线追踪，含天光反弹。曝光像眼睛一样稍有滞后，所以走出昏暗的通道时，大厅会晃眼片刻。',
    },
    'weenie-sightline': {
      title: '屋顶之上的塔',
      subtitle: '把塔往上拉。每条看得见它的街都会上色，原本乱走的人开始朝同一个方向走。',
      physicsNote:
        '从眼睛高度到塔顶的视线会与每个屋顶做遮挡检测；行人只有在看得见塔或刚刚看见过时才会转向它。',
    },
    'softlock-map': {
      title: '钥匙在哪里，谁会被困住',
      subtitle: '拖动钥匙。橙色标出的地方，游戏还在运行，你却再也出不去。',
      physicsNote:
        '状态为（格子，是否有钥匙）。从起点向前搜索的结果减去从出口向后搜索的结果就是软锁，每次移动都会重新计算。',
    },
    'shuffle-bag': {
      title: '一片湖，两条船',
      subtitle: '两条船都靠运气钓鱼，鱼的比例也一样，但只有一条会被一连串旧靴子压沉。',
      physicsNote:
        '独立抽取对比 Fisher–Yates 洗牌袋。共 n 种、每种 k 个时，最长要隔 2k(n − 1) 块别的。',
    },
    'spring-damper': {
      title: '弹簧阻尼物理',
      subtitle: '不再规定“300 毫秒挪完”，而是像挂在真弹簧上——利落或轻弹，自己自然停稳。',
      physicsNote: '半隐式欧拉积分求解 m·x″ + c·x′ + k·x = 0；阻尼比 ζ = c / (2√(km))。',
    },
    'interruptible-motion': {
      title: '可打断动效对比固定缓动',
      subtitle: '动画播到一半临时反悔，弹簧会顺着惯性丝滑掉头；固定缓动只会生硬卡顿从头来。',
      physicsNote: '弹簧携当前 (x, v) 无缝重定新目标；关键帧动画则从自己的第一帧重新开始。',
    },
    'hysteresis-schmitt': {
      title: '迟滞防闪烁',
      subtitle: '给“开启”和“关闭”设两道错开的门槛，抖动的指针或传感器停在边缘再也不会狂闪。',
      physicsNote: '施密特触发器：x > T_high 开启，x < T_low 关闭；噪声为定种子高斯分布。',
    },
    'twinning-timing': {
      title: '两条手臂，一个动作',
      subtitle: '把第二只手臂推迟几帧，同一个动作就不再像机器。',
      physicsNote: '每秒 24 帧的正向运动学；每个关节通过阻尼弹簧追随关键姿势。',
    },
    'moving-hold': {
      title: '一尊雕像和一只猫',
      subtitle: '两只猫都转过来看你，然后停下。其中一只彻底不动了。',
      physicsNote: '姿势 = 阻尼回稳 + 缓慢漂移 + 呼吸。',
    },
    'sidechain-headroom': {
      title: '侧链闪避与动态余量',
      subtitle: '有人开口时背景乐自动轻下去，字字清亮——说完又顺滑回升。',
      physicsNote: '触发轨包络跟随器（attack/release）驱动增益衰减 = (L − T)(1 − 1/ratio) dB。',
    },
    'audio-occlusion': {
      title: '音频遮蔽与低通闷响',
      subtitle: '隔墙传来的声音会发闷发沉，不只是变轻——就像隔着墙听见邻居家放音乐。',
      physicsNote: 'Web Audio BiquadFilter 低通滤波；墙挡住音箱到耳朵的射线越多，截止频率越低。',
    },
    'worldizing-room': {
      title: '房间里的收音机',
      subtitle: '从收音机旁走开，录音室里的录音就变成真实房间里的一只小喇叭。',
      physicsNote:
        '喇叭带通与柔和削波，再与双耳脉冲响应做卷积：由所画房间的镜像声源反射组成，之后是按 Eyring 公式衰减的噪声尾音。',
    },
  },
  paths: {
    'fix-plastic-3d': {
      title: '彻底治好“看着像塑料”',
      subtitle:
        '真实掠射反光、分材质粗糙度、干净暗缝、稳妥接触阴影，再加上接住高光的微倒角与磨损。',
      symptom: '所有东西看着都像反光廉价塑料或注塑玩具',
      beforeLabel: '表面一层死板塑料油光，物体还飘在桌面',
      afterLabel: '材质分量可信、粗糙度分明、接触稳实、棱边挂着利落高光',
      imagePrompt:
        '物理可信的自然材质：掠射边缘反光自然增强，不同部件呈现缎面与哑光的丰富粗糙度对比，深凹槽保持干净暗部绝不漏天空反光，底部压出紧实接触阴影，硬表面带精细受光倒角，仅在暴露棱角保留克制局部磨损。保持原主体与构图不变。',
      verification:
        '同一机位前后对比：不同部件高光宽窄有别、深缝压暗不发亮、底座稳稳压在桌面、棱边挂着纤细高光细线。',
      steps: {
        fresnel: {
          why: '先立住真实表面的反射规律：正面看材质本色，视线越斜，边缘越自然变成镜面。',
          lookFor: '把视角从俯视压低到掠射角度——看水底石子渐隐、天空倒影接管水面。',
        },
        'microfacet-roughness': {
          why: '光有菲涅尔还不够，如果金属、皮革和木头共用同一个光滑度，看着照样像同一块塑料。',
          lookFor: '对比皮革握把上柔和宽大的绒面反光，和机加工拨盘边缘清脆锐利的细亮斑。',
        },
        'specular-occlusion': {
          why: '没有什么比深槽暗缝里莫名亮着蓝天反光更能一秒穿帮“假 CG”的了。',
          lookFor: '往狭长凹槽内部看——真实表面会把被遮挡腔体里的多余天空反射彻底压掉。',
        },
        'contact-shadows': {
          why: '物体接触地面的边缘缺了那道紧实黑缝，大脑会立刻判定它是 P 上去或者飘着的。',
          lookFor: '紧盯马克杯底与台面相接处——那一条极细的暗缝瞬间给杯子注入了物理重量。',
        },
        'bevel-edges': {
          why: '现实工业制品没有数学 90° 锐直角；微小的倒角能接住纤细高光，一眼立住立体结构。',
          lookFor: '顺着深色金属块的棱线看——细长高光带把死板方块瞬间变成了精加工硬件。',
        },
        'edge-wear': {
          why: '全身一尘不染的出厂漆太假；只在常碰的棱角添上极克制的微掉漆，既有故事感又不显脏。',
          lookFor: '注意银色底材钢色只露在凸出棱线和锁扣上，大块平面漆层依然干净完整。',
        },
        'height-stratified-wear': {
          why: '墙面与大环境可选进阶：均匀脏迹云块看着像程序滤镜；按高度分层排布墙脚潮渍、人手柔光与檐下水痕，房间立刻落地生根。',
          lookFor:
            '从踢脚线一路向上扫到顶角线——潮暗墙脚、开关周围的缎面触碰区，以及挑檐下方的纵向流痕。',
        },
        'macro-waviness': {
          why: '大面积建筑与玻璃可选进阶：数学绝对平面一到掠射角就暴露 CG 味；柔和的低频微起伏能让抹灰墙与面板瞬间活过来。',
          lookFor: '把掠射光角度拉低，观察墙面光带和玻璃倒影柔和微漾，而不再像激光一样死板笔直。',
        },
      },
    },
    'cinematic-lighting-stack': {
      title: '把太平的假光照做成电影感',
      subtitle: '让每盏灯师出有名，搭出冷暖色温对比，让光弹起来，勾出轮廓，再像胶片一样柔化高光。',
      symptom: '光照又平又假，亮得莫名其妙，阴影死灰一团',
      beforeLabel: '无方向感的大平光配死灰阴影',
      afterLabel: '光源交代清晰、冷暖纵深、环境溢色与胶片级高光过渡',
      imagePrompt:
        '电影感动机布光：以可见的 2700K 暖色台灯为主光，与窗外冷蓝环境天光形成冷暖对比，多跳柔和间接光托起暗部细节，彩色墙面将淡淡暖色溢色映到邻近白面，克制的逆光轮廓光把主体从暗背景托出，搭配胶片感高光滚降保住窗外与灯泡细节。',
      verification:
        '一眼能指出主光源在哪、看得出清晰冷暖对比、暗部能找到带色反光、最亮的高光里依然保留细节。',
      steps: {
        'motivated-lighting': {
          why: '把主光绑定在画面里看得见的东西上——台灯、窗户或火光，所有阴影立刻合情合理。',
          lookFor: '对比死气沉沉的均匀亮屋，和从黄铜台灯倾泻而出的那一汪暖光。',
        },
        'kelvin-color-temperature': {
          why: '纯白光太像实验室。用 2700K 暖色室内灯撞上 6500K+ 冷蓝天光，氛围与纵深瞬间出来。',
          lookFor: '把台灯色温往暖拖、保持窗光偏冷——看球体立刻分出截然不同的冷暖受光面。',
        },
        'multi-bounce-gi': {
          why: '只算直射光时，阴影会塌成死黑洞。真实光线在墙面天花板间来回弹射，轻轻托起每个角落。',
          lookFor: '从“0 跳直射”切到“2–3 跳”——死黑墙角立刻透出层次，整个房间活了过来。',
        },
        'color-bleeding': {
          why: '弹射光会捎上它撞到的墙面颜色，受晒红墙会自然把旁边白物体的暗部染暖。',
          lookFor: '盯住白色石膏像的背光脸颊——死灰瞬间变成真实可信的陶红暖反光。',
        },
        'rim-light': {
          why: '深色主体在暗背景前很容易糊成一团，一道克制的背光亮边能瞬间把剪影托出来。',
          lookFor: '沿着主体轮廓追踪那道暖金亮线——不破坏暗调氛围，却立刻拉开前后层次。',
        },
        'tone-mapping': {
          why: '亮窗和强灯若不经胶片色调曲线柔化滚降，就会直接过曝成惨白死块。',
          lookFor: '提高曝光并对比“硬裁切”与“ACES”——窗外云层依然保留纹理，不再白成一片。',
        },
      },
    },
    'atmosphere-optics-camera': {
      title: '给干瘪 CG 加上空气感、光学与镜头味',
      subtitle: '看得见的空气光束、斑驳投影、接触硬化软影、压实暗缝、物理辉光与真实浅景深。',
      symptom: '3D 渲染看着像抽了真空的工业样图，干瘪僵硬、全画面一样锐',
      beforeLabel: '真空透明空气、呆板光斑、贴纸阴影、从近到远一样清晰',
      afterLabel: '立体光柱、斑驳树影、落地暗缝、克制辉光与奶油散景',
      imagePrompt:
        '50mm f/2 镜头实拍质感室内：柔和阳光穿透轻薄空气雾形成清晰光柱，斑驳树影洒满地板，阴影接触处锐利、远处渐柔，墙角缝隙自然压暗，仅最亮高光泛出克制光学辉光，远景灯光融化为柔和圆形散景。',
      verification:
        '能在空气里看出光线方向、物体着地处影缘锐利、缝隙压暗扎实、只有真发光体起晕、主体锐利而背景柔化。',
      steps: {
        'volumetric-fog': {
          why: '绝对清澈的真空空气会让空间变扁。一层薄散射雾能让光束显形并把远景自然推远。',
          lookFor: '拉高柱廊的雾气浓度——柱间立刻浮现斜射光柱，远处廊柱淡入薄雾。',
        },
        gobos: {
          why: '光秃秃的光源只会打出一块呆板亮斑。加一层树叶、百叶窗或窗格投影，立刻把画外世界带进画面。',
          lookFor: '对比光秃窗光和拂过墙面、地面与长凳的斑驳树叶光影。',
        },
        pcss: {
          why: '从头糊到尾的均匀软影看着像贴纸。真实阴影在接触处清晰利落，离得越远越散开。',
          lookFor: '把遮挡物抬高——对比固定模糊的 PCF，看 PCSS 半影随高度自然变宽而底边依旧锐利。',
        },
        gtao: {
          why: '墙角和物体底部那一圈柔和环境暗影，能彻底治好亮房间里道具“飘着”的毛病。',
          lookFor: '拖动球体上的对比分割线——看接触缝变实变暗，而受光面丝毫不脏。',
        },
        bloom: {
          why: '镜头会把所有光都散开一点，但只有在极亮的发光体周围才看得出光晕，旁边的哑光物体依旧清晰。',
          lookFor: '在霓虹灯牌上对比“关闭”与“辉光”——注意旁边白色哑光贴纸依旧边缘锐利。',
        },
        'bokeh-depth-of-field': {
          why: '把焦点锁死在主体、让远景灯光融成圆形散景，是从干瘪 CG 跨进电影感最快的一步。',
          lookFor: '把焦平面滑到灯塔上——前景和远方城市窗灯立刻化作通透柔和的光斑圆点。',
        },
      },
    },
    'studio-native-ui': {
      title: '告别“一眼 AI 模板味”的界面',
      subtitle:
        '唯一视觉焦点、视觉重心居中、同心圆角、舒适行宽、纹丝不动的等宽数字与顺手点击热区。',
      symptom: '界面又挤又平，看着像随手生成的通用 AI 模板',
      beforeLabel: '到处抢戏、圆角鼓包、数字乱抖、按钮小得难戳',
      afterLabel: '焦点唯一、精密圆角、数字齐整、点击干脆利落',
      imagePrompt:
        '沉稳哑光中性色上的工作室级原生软件界面：唯一清晰的主标题与主操作按钮、视觉重心居中的图标、嵌套面板严格同心圆角、舒适的中等阅读行宽、笔直对齐的等宽数字，以及宽裕好点的操作热区。',
      verification:
        '眯眼看屏幕只有一个主焦点领跑、图标看着正居中、嵌套圆角缝隙均匀、动态数字不抖动、点击绝不误触旁边危险按钮。',
      steps: {
        'visual-hierarchy': {
          why: '标题、辅助信息和按钮字号对比度全差不多时，用户会愣住不知道该先看哪。',
          lookFor: '拉大眯眼模糊度——好布局里，主操作和主标题依旧第一时间跳出来。',
        },
        'optical-alignment': {
          why: '播放键、箭头和圆形图标死按外接框居中，人眼看着就是歪的。',
          lookFor: '在播放按钮上切换“几何”与“视觉”——往右微推一点，瞬间稳稳落进视觉正中心。',
        },
        'concentric-border-radius': {
          why: 'AI 模板最爱全站套同一个圆角，嵌套转角全鼓包。减去内边距后，面板立刻像一整块精密加工件。',
          lookFor: '从“朴素”切到“同心”并看转角放大镜：不均匀的缝隙 Δ 立刻变成等宽圆环。',
        },
        'typographic-measure': {
          why: '铺满整屏的长行文字每换行一次都容易串行。锁在 60–75 字符宽，读起来轻松得多。',
          lookFor: '把行宽拖过 90 字符再拉回约 66——换行瞬间变顺，段落节奏也稳下来。',
        },
        'tabular-numerals': {
          why: '比例数字一跳动整列都在左右抖，满屏视觉噪音。等宽数字让数据面板立刻沉静易扫视。',
          lookFor: '盯住小数点辅助线：比例列每跳一下都在晃，等宽列纹丝不动。',
        },
        'fitts-law': {
          why: '挤在一起的小图标又慢又容易点错——旁边要是“删除”按钮就更危险。加大热区并拉开间距，手感立刻变轻松。',
          lookFor: '打开热区透视分别点“导出”——操作难度指数下降，误触“删除”彻底消失。',
        },
      },
    },
    'fix-dark-mode-craft': {
      title: '治好又平又刺眼的暗色模式',
      subtitle:
        'APCA 感知对比度、越高越亮配顶边微光棱线、沉稳明度分层、均匀 OKLCH 强调色与清晰焦点。',
      symptom: '暗色界面要么刺眼费神、要么糊成一团黑，看两分钟眼睛就累',
      beforeLabel: '#000 底上刺眼的 #FFF 字、发脏的强调色、看不清的灰小字',
      afterLabel: '沉稳深墨画布、清脆易读的层级与亮度齐整的 OKLCH 强调色',
      imagePrompt:
        '深墨画布上的沉稳暗色界面：抬升面板逐级微亮、每层顶边带一丝微弱高光棱线、柔和灰白正文、用克制明度台阶取代杂乱边框，以及感知亮度一致的强调色。',
      verification:
        '暗屏下完整读完一段正文不发晕刺眼，辅助说明通过 APCA Lc ≥ 60，浮层不靠发光粗边框也能清清楚楚浮出来。',
      steps: {
        'apca-perceptual-contrast': {
          why: '老旧 WCAG 常常给暗色下根本看不清的灰字盖“通过”章，APCA 才真正懂暗底浅字的视觉规律。',
          lookFor: '试一下“暗色陷阱”预设——WCAG 说通过，APCA 一秒揪出读着费劲的暗灰说明字。',
        },
        'dark-mode-halation': {
          why: '投影在暗底上全隐身，层与层糊成一团。让高处表面更亮，并在顶边挂一丝微弱高光棱线。',
          lookFor: '对比 #000/#FFF 与工艺做法：弹层稳稳浮在卡片之上，文字也不再刺眼发虚。',
        },
        'tonal-layering': {
          why: '与其到处堆边框和投影，不如靠细腻的明度台阶自然托出纵深。',
          lookFor: '单凭干净的灰阶明度差，就能一眼分清画布底、主面板和抬起浮层。',
        },
        'oklch-color-space': {
          why: 'HSL 里同为“55% 亮度”的强调色，黄色刺眼、蓝色沉底。OKLCH 让每种领域色视觉亮度严丝合缝。',
          lookFor: '在 OKLCH 实验里打开灰度检查——OKLCH 色带平滑如一，HSL 则明暗乱跳。',
        },
        'visual-hierarchy': {
          why: '标题、元信息和按钮对比度全都差不多时，暗色界面尤其容易让人失去焦点。',
          lookFor: '拉大眯眼模糊——好布局里，主操作按钮和标题依然最先抓眼。',
        },
      },
    },
    'tactile-game-motion-audio': {
      title: '把手感做实：打击感、动效与混音',
      subtitle:
        '精准命中顿帧、宽容土狼跳、随时可打断的弹簧动效、防抖状态机，以及关键声音永远透出的混音。',
      symptom: '游戏或应用发飘发肉不跟手，声音还糊成一团',
      beforeLabel: '砍人像切空气、崖边老失误、动画卡顿、状态狂闪、混音发闷',
      afterLabel: '拳拳到肉、操作跟手、丝滑可打断动效与清脆通透的混音',
      imagePrompt:
        '极具打击感的动作游戏瞬间：重击命中瞬间画面精准顿帧，爆出锐利火花与短促镜头震动，主角在离崖半步处利落起跳，界面菜单带着柔和弹簧势能到位，打击音效与人声在自动让位的背景音乐之上清脆透出。',
      verification:
        '每次命中都有清晰顿挫、晚按一拍的跳台仍能起跳、连点动画丝滑改道、边界状态零闪烁、人声与重击干净切出背景乐。',
      steps: {
        hitstop: {
          why: '命中瞬间定格 3–6 帧，才能让大脑读出“打中了实心东西”的阻力感。',
          lookFor: '开关顿帧各点一次出拳——接触瞬间的短暂定格让假人瞬间重了十倍。',
        },
        'coyote-time': {
          why: '玩家跑出平台边缘后晚按零点零几秒是常态，给约 100 ms 宽容窗口手感立刻从苛刻变爽快。',
          lookFor: '对比实验里上下两条跑道——同一记稍晚的按键，严苛判定直接掉坑，土狼时间稳稳越过。',
        },
        'spring-damper': {
          why: '线性或僵硬的定长过渡像机械臂；适度阻尼的弹簧让面板带着清晰物理质感自然落位。',
          lookFor: '切换“利落”和“轻弹”预设——注意临界阻尼弹簧既快又干脆，毫不拖泥带水。',
        },
        'interruptible-transitions': {
          why: '必须等播完才能响应的动画最显卡顿。从当前位置与速度实时改道，每次点击都零延迟。',
          lookFor: '动画中途快速连点——朴素面板生硬跳回起点，可打断面板则顺着惯性丝滑拐向新目标。',
        },
        hysteresis: {
          why: '单阈值在边界稍有抖动就会疯狂来回切。拆成高开低关双阈值，悬停、冲刺和摇杆状态立刻稳如泰山。',
          lookFor: '在阈值附近输入带噪信号——单比较器疯狂闪烁，施密特触发器只利落切换一次。',
        },
        'sidechain-ducking': {
          why: '重击或人声响起时顺滑压低几 dB 背景乐，不爆音就能让主角声音气势十足地透出来。',
          lookFor: '点试听并触发信号——亲耳听闪避如何让前景重击干脆切开背景乐。',
        },
        'audio-occlusion': {
          why: '隔墙声音该靠低通滤波滤掉清脆高频，而不是只调小音量——房间隔断的空间感瞬间立起。',
          lookFor: '点试听并在木墙与混凝土墙之间切换——听明亮泛音如何闷成真实的隔墙低响。',
        },
      },
    },
  },
  faults: {
    plastic: { phrase: '看着像塑料' },
    floaty: { phrase: '手感发飘' },
    flat: { phrase: '画面太扁平' },
    'fake-light': { phrase: '灯光看着假' },
    sterile: { phrase: '太像假 CG' },
    'dead-buttons': { phrase: '按钮没质感' },
    cluttered: { phrase: '界面太杂乱' },
    'dark-mode': { phrase: '暗色模式太平' },
    muddy: { phrase: '声音发闷糊成一团' },
    flicker: { phrase: '界面老是闪烁' },
  },
};
