# M+咖啡馆

入口：cafe_00

变量：order_choice = ""
变量：found_painting = false
变量：asked_remy = false
变量：vincent_affinity = 0
变量：affinity_order_rewarded = false
变量：affinity_coffee_talk_rewarded = false
变量：affinity_taste_rewarded = false
变量：coffee_feedback_done = false
变量：clue_01_same_death = false
变量：clue_02_medal_story = false
变量：clue_03_painting = false
变量：clue_04_painting_origin = false
变量：clue_05_remy_life = false
变量：clue_06_factory = false
变量：clue_remy_vincent = false
变量：clue_remy_lucienne = false

## 前情提要 {#cafe_00}

背景：Cafe_Outdoor_Grey

旁白：你受到谢尔盖·加基列夫的委托，寻找失踪的雷米·方丹。  
你之前在他的公寓里发现了一些这家咖啡馆售卖的咖啡豆。  
推测这里是雷米·方丹常来的地方，所以前来调查。

跳转：cafe_01

## 咖啡馆门口 {#cafe_01}

背景：Cafe_Outdoor_Grey

旁白：Mystery Plus咖啡馆位于巴黎第6区的边缘。今天没什么阳光，视线之内昏昏沉沉的。

旁白：巴黎大部分店铺建筑都以巴洛克风格为主，但这家店不太一样，比较接近于几个月前你们在世博会上见过的“装饰艺术风格”。

旁白：几何图形构成了装饰边的延长线，是干净而自信的比例。市政建设统一规定的灰蓝色屋顶和白金相间的门面像是天生的一样融洽。

旁白：靠近门口，突然门被大力推开，从里面跌跌撞撞出来一个人。

旁白：他面色通红，额头冒汗，神情激动，朝店里的方向破口大骂：

**路人**：不是说这里能接受各种新鲜思想吗！？不是说这里和其他保守派咖啡馆不一样吗！？太让我失望了！

旁白：而回应他的是从门里戳出来的一根拖把，毛刷几乎怼在了他的脸上。

立绘M：Vincent_Mop

**咖啡馆老板**：出去。

旁白：说话的是个扎着辫子穿着围裙的中年男人，看起来像是咖啡馆的老板。他的声音沉稳而锋利，虽不响亮，却带着一股军人的威严。

**咖啡馆老板**：这里不欢迎宣扬仇恨的人。

旁白：这顾客欲言又止了几秒，最后悻悻地转身离去。中年男人盯着他的背影直到走出院子才神色缓和了过来，像是把开关拨回了“咖啡馆老板”那一档。

立绘M：Vincent_Normal

**咖啡馆老板**：不好意思，刚才有点小矛盾，已经没事了，请进。

立绘M：无

跳转：cafe_02

## 咖啡馆柜台 {#cafe_02}

背景：复古巴黎咖啡馆的午后时光

旁白：推门而入时，你闻到了一股温暖的烘焙香气。

旁白：老板顺手把拖把交给了一位同样穿着围裙的女服务员，示意她打扫一下地上散落的杯子残骸。

旁白：她轻快地走了过来接过拖把。

立绘M：Lucienne_Mop

**露西安**：是你啊~怎么想到来这儿了，要喝咖啡吗？还是来点甜品？

旁白：你认出了这是你的同学，露西安·博勒加德。

立绘M：Lucienne_Order

**露西安**：嗯，我比较闲的时候会来这里打工。要不要试试我做的小甜水？文森特不喜欢做这些，但顾客都说不错。

旁白：吧台里的文森特听见后轻咳了一声。露西安偷笑了一下，又压低声音说：

**露西安**：别理他，他就知道传统手冲和意式咖啡。

立绘M：无

旁白：你看了看菜单，一块是设计制作精良，排版印刷考究，嵌在墙里的金属板。另一块是明显最近新加的，手写字体可爱娟秀，挂在旁边的小木板。

选项：你想看看什么？

- 看看金属板菜单 → 展示道具：Metal_Menu
- 瞧瞧手写小木牌 → 展示道具：Wood_Menu
- 我想好了，点单。 → cafe_order

## 点单选项 {#cafe_order}

选项：你想点什么？

- 来个招牌咖啡，要香一点的。 → cafe_order_01
- 咖啡就是要苦，我选 Diamants Bleus！ → cafe_order_02
- 想要牛奶咖啡，冰的。 → cafe_order_03
- 要芝士蛋糕，咖啡什么的随便吧。 → cafe_order_04

## 点单01 {#cafe_order_01}

**我**：来个招牌咖啡，要香一点的。

设置变量：order_choice = "aromatic"

如果：affinity_order_rewarded == false
增加变量：vincent_affinity = 1
设置变量：affinity_order_rewarded = true
条件结束

跳转：cafe_order_complete

## 点单02 {#cafe_order_02}

**我**：咖啡就是要苦，我选 Diamants Bleus！

设置变量：order_choice = "bitter"

跳转：cafe_order_complete

## 点单03 {#cafe_order_03}

**我**：想要牛奶咖啡，冰的。

设置变量：order_choice = "iced_milk"

如果：affinity_order_rewarded == false
增加变量：vincent_affinity = 1
设置变量：affinity_order_rewarded = true
条件结束

跳转：cafe_order_complete

## 点单04 {#cafe_order_04}

**我**：要芝士蛋糕，咖啡什么的随便吧。

设置变量：order_choice = "cheesecake"

跳转：cafe_order_complete

## 点单完成 {#cafe_order_complete}

旁白：下单，付钱。文森特和露西安开始忙活。

跳转：cafe_question

## 调查问题 {#cafe_question}

选项：接下来你打算？

- 询问雷米·方丹的事情。 → cafe_question_01
- 关于店里的咖啡。 → cafe_question_02
- 在店里随便看看。 → cafe_question_03
- 关于刚才被赶出去的人。 → cafe_question_04

## 询问雷米·方丹的事情 {#cafe_question_01}

**我**：请问你认识雷米·方丹吗？他可能常来你们店。也许还和另一位像艺术家的中年人一起。

立绘R：Vincent_Think

**文森特**：哦，你说的是那个沉默寡言的年轻人和他的艺术家老师？他们是师生关系吧，我猜。

**我**：在你看来他们关系如何？他们平时聊些什么呢？

**文森特**：聊音乐，聊编曲，聊小提琴，聊职业发展。我听到的就是这些，他们两个也挺有意思，一个话不多，一个话太多。

**文森特**：关系嘛，应该不错吧。那年轻人很安静，讲话很轻，也不频繁。

立绘R：Vincent_Normal

**文森特**：你的咖啡好了，想坐哪儿？窗边阳光好点，角落里安静舒服点。

立绘R：无

设置变量：asked_remy = true

设置变量：clue_remy_vincent = true
如果：clue_remy_lucienne == true
设置变量：clue_05_remy_life = true
条件结束

跳转：cafe_seat00

## 关于店里的咖啡。 {#cafe_question_02}

**我**：老板，你这边的菜单好像和外面的咖啡馆不太一样？重合的不多，而且有些在别处没见过。

立绘R：Vincent_Agree

**文森特**：没错，菜单上面两行都是我的独家配方，有很多人喜欢。买豆回去自己冲也可以，当然在店里会更好喝一点。

**文森特**：不过呢，没有一家咖啡馆能满足所有人，也没有一个人能接受一家咖啡馆的全部。

**文森特**：就比如名气和生意都很好的 Procope，自认为是咖啡馆，但他们店里的饭菜比咖啡好太多了。

**文森特**：我也会过去吃饭，但不会点他们的咖啡。

立绘R：Vincent_Normal

**文森特**：你的咖啡好了，想坐哪儿？窗边的阳光好点，角落里安静舒服点。

立绘R：无

如果：affinity_coffee_talk_rewarded == false
增加变量：vincent_affinity = 1
设置变量：affinity_coffee_talk_rewarded = true
条件结束

跳转：cafe_seat00

## 在店里随便看看。 {#cafe_question_03}

旁白：你看了看周围，吧台上整齐地陈列着虹吸壶、手摇磨豆机、老式手冲壶，像是某种军械库。
 
旁白：吧台后的墙上挂着不同颜色的围裙，咖啡豆容器，奶缸杯和其他工具。边上挂着几枚军队里的勋章，墙上还贴着告示：“没有包间，没有正餐，没有免费报纸。”

旁白：走过几步，墙角有一台精致的留声机，属于成熟女性的那种优雅而慵懒的声音正从音箱里缓缓蔓延而出：

 **留声机**：“I'm a shape shifter,at Poe's masquerade.Hiding both face and mind,All free for you to draw....”

旁白：店里有3桌客人。靠窗和墙角都有空桌。你打算坐在哪儿？

跳转：cafe_seat00

## 刚才被赶出去的人。 {#cafe_question_04}

**我**：我有点好奇，刚才那个被你赶出去的人是怎么回事？

立绘R：Vincent_Normal

**文森特**：噢，不重要。刚才他嚷嚷着日耳曼人至高无上什么的，瞧不起其他地方的人，还特别讨厌犹太人，一个种族主义者竟敢来我的店。

**我**：这样啊，直接赶客人的咖啡馆还真不多见，看来老板是个很有原则的人。

**文森特**：我也不差那么一杯咖啡钱。

**文森特**：你的咖啡好了，想坐哪儿？窗边的阳光好点，角落里安静舒服点。

立绘R：无

跳转：cafe_seat00

## 选择座位 {#cafe_seat00}

选项：坐哪儿？

- 坐窗边。 → cafe_seat01
- 坐角落。 → cafe_seat02

## 坐窗边。 {#cafe_seat01}

立绘M：Lucienne_Coffee

背景：Cafe_Window

旁白：你走到窗边坐下，露西安端上了你的饮品。外面的云层散开了一些，阳光透过窗户洒落进来，给你和咖啡都覆盖了一层金色的薄纱。

立绘M：无

旁白：你喝着咖啡，想着自己要办的事情，思考已经知道的线索，可能是店里很安静，隔壁桌顾客的聊天毫无阻碍地传入你耳中。

**看起来稳重的男人**：七厂说是要重建，但是很久都没动静，本以为调去别的厂子混一阵就能回去的，没想到一拖就是好几年啊。你说会不会是有什么蹊跷？

**翘着二郎腿的男人**：想什么呢，你就一打工的，开哪个厂关哪个厂都是老板的事儿，咱们混口饭吃的就别帮老板操心生意上的事了。

**看起来稳重的男人**：但是我现在要去四厂上工，离家太远了，来回一趟一个多小时，下了班都没时间去喝一杯。原先一小时够我来回好几次的了。

**翘着二郎腿的男人**：我倒是觉得，让一家分厂就这么停工好几年不像是公司的做派。搞不好是别的什么原因才一直没让七厂复工。

**看起来稳重的男人**：能有什么原因？我就说有什么蹊跷吧！难道是那时候公司在研发什么新材料然后爆炸了？

**放下了二郎腿的男人**：不可能，研发新材料怎么会大晚上的在七厂搞，你不如担心是德国人来轰炸了。

**看起来不再稳重的男人**：妈的别说了，一提德国人我就紧张。

旁白：然后他们的话题变成了抱怨战争带来的破坏和损失。

旁白：你品味着手里的咖啡，感受着时间慢慢流逝。

设置变量：clue_06_factory = true

跳转：seat_action_00

## 坐角落。 {#cafe_seat02}

背景：Cafe_Corner

立绘M：Lucienne_Coffee

旁白：你走到角落坐下，露西安端上了你的饮品。这里很安静，虽然阳光对店铺深处的影响力有限，但这里的视角能更好的欣赏店里的装饰。

立绘M：无

旁白：在巴黎生活好几年了，传统建筑美学已经看腻，这里的观感让你觉得很新鲜。

旁白：你的视线落到了墙上的一幅画上。

展示道具：Composition Minus One

设置变量：clue_03_painting = true

设置变量：found_painting = true

旁白：鲜艳的红、橙、黄与深沉的蓝、紫、黑交织在一起，几何图形之间穿插着方向各异的线条与曲线。

旁白：这幅画仿佛有着自己的节奏。你的视线不由自主地在不同的色块之间游移，却始终找不到一个适合停留的地方。

旁白：不知为什么，盯着它看久了，你开始感到一丝不适。

旁白：你收回视线，整理思路。接下来你打算？

跳转：seat_action_00

## 喝完行动 {#seat_action_00}

选项：接下来你打算？

- 找露西安聊聊。 → seat_action_01
- 去吧台和老板聊聊。 → seat_action_02
- 坐着歇会儿。 → seat_action_03

## 找露西安聊聊 {#seat_action_01}

背景：Cafe_Bar

旁白：你来到咖啡馆的另一边，露西安正在收拾之前客人用过的餐具。

立绘L：Lucienne_Mop

**露西安**：嗯？怎么啦？我们店的东西不错吧？

**我**：确实不错，咖啡很好喝。

选项：聊点什么呢？

- 关于雷米·方丹。 → Question_Lucienne_01
- 关于你自己。 → Question_Lucienne_02

## 关于雷米·方丹 {#Question_Lucienne_01}

**我**：你看，雷米突然失踪了，我知道你一定很担心。我也是受了加基列夫委托找他，现在还在四处搜集线索呢。

**我**：我刚从他家过来，发现厨房里有好几包这边的咖啡豆才想过来看看的，似乎他和加基列夫经常会来？

立绘L：Lucienne_Normal

**露西安**：是啊，我不是每天都来打工的，所以偶尔能在这儿碰到他们。

**我**：那你觉得他们关系怎么样？

**露西安**：你知道，雷米受过创伤，说话对他来说有时候是个负担。所以他在学校绝大部分时间都很安静。

**露西安**：有一次他们在店里的时候，雷米看起来要说什么，但一副喘不上气的表情。加基列夫马上就停下了唠叨，掏出纸笔递给他。

旁白：露西安稍微低下头，换上了一个复杂的表情。

立绘L：Lucienne_Memory

**露西安**：我和他之间也是这样的。

立绘：无

设置变量：clue_remy_lucienne = true
如果：clue_remy_vincent == true
设置变量：clue_05_remy_life = true
条件结束

选项：聊点什么呢？

- 关于你自己。 → Question_Lucienne_02
- 结束对话。 → Question_Lucienne_end

## 关于你自己。 {#Question_Lucienne_02}

**我**：我受了加基列夫委托，在到处找雷米的线索嘛。没想到能在这碰到你，怎么想到来打工了呢，你们班作业少？

立绘L：Lucienne_Coffee

**露西安**：因为我喜欢做小甜水啊~

**我**：啊？

立绘L：Lucienne_Normal

**露西安**：哎，其实就是想养活自己，也挣点钱补贴家用。我既不像那些还没毕业就被“未来之声”看上的人，也没有那种就算成绩一塌糊涂也不用担忧出路的家底。

**露西安**：巴黎很大，欧洲更大，可是欧洲真的需要那么多音乐家吗？我总觉得现在到处都是学音乐的人啊，等我们毕业了，也许连份工作都不好找吧。

立绘L：Lucienne_Order

**露西安**：想到这些很烦，还不如喝点小甜水，再配块芝士蛋糕或者烤蛋挞就更好了。

**我**：嗯，下次来一定点小甜水。

立绘：无

选项：聊点什么呢？

- 关于雷米·方丹。 → Question_Lucienne_01
- 结束对话。 → Question_Lucienne_end

## 结束对话 {#Question_Lucienne_end}

选项：打算做什么呢？

- 去吧台和老板聊聊。 → seat_action_02
- 离店。 → Cafe_exit

## 去吧台和老板聊聊 {#seat_action_02}

背景：Cafe_Bar

旁白：你端着喝完的杯子来到吧台，此时老板在收拾东西，他背对着你，取下了挂在墙上的勋章，仔细擦了擦之后又挂了回去。然后转过身。

立绘R：Vincent_Normal

**文森特**：喝完了？还想来点什么吗？

跳转：Question_Vincent_Menu

## 吧台后的老板 {#Question_Vincent_Menu}

选项：聊点什么呢？

- 刚才喝的咖啡。 → Question_Vincent_01 【如果 coffee_feedback_done == false 且 (order_choice == "aromatic" 或 order_choice == "bitter" 或 order_choice == "iced_milk")】
- 这勋章一定很有意义。 → Question_Vincent_02
- 墙上的画很特别。 → Question_Vincent_03 【如果 found_painting == true】
- 关于雷米·方丹。 → cafe_question_01-1 【如果 asked_remy == false】
- 结束对话。 → Question_Vincent_end

## 刚才喝的咖啡 {#Question_Vincent_01}

如果：coffee_feedback_done == true
跳转：Question_Vincent_Menu
否则如果：order_choice == "aromatic"
跳转：Question_Vincent_01-1
否则如果：order_choice == "bitter"
跳转：Question_Vincent_01-2
否则如果：order_choice == "iced_milk"
跳转：Question_Vincent_01-3
否则
跳转：Question_Vincent_Menu
条件结束

## aromatic {#Question_Vincent_01-1}

**我**：咖啡真好喝，我喜欢这香味。

立绘R：Vincent_Normal

**文森特**：其实咖啡的香味是个很广泛的概念，你觉得闻起来像什么？

选项：味道的回忆

- 嗯，坚果和榛子？ → Question_Vincent_01-1-1
- 呃，香草爆米花？ → Question_Vincent_01-1-2
- 唔，玫瑰花香吧？ → Question_Vincent_01-1-3

## 坚果和榛子 {#Question_Vincent_01-1-1}

**我**：感觉像坚果和榛子的味道，有点浓烈。

**文森特**：嗯，喜欢就好，下次可以尝尝不同的口味。

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## 香草爆米花 {#Question_Vincent_01-1-2}

**我**：这味道绝了，让我想起电影院里的爆米花，你看我都喝完了还能闻到残留的香味。

立绘R:Vincent_Agree

**文森特**：嗯~毕竟是招牌款式，花了不少时间研发的，你能喜欢，我很高兴。

如果：affinity_taste_rewarded == false 且 coffee_feedback_done == false
增加变量：vincent_affinity = 1
设置变量：affinity_taste_rewarded = true
条件结束

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## 玫瑰花香 {#Question_Vincent_01-1-3}

**我**：好像是玫瑰花香和薰衣草的味道，很淡雅。

**文森特**：嗯，喜欢就好，下次可以尝尝不同的口味。

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## bitter {#Question_Vincent_01-2}

**我**：这咖啡很苦，但是我喜欢。

立绘R：Vincent_Normal

**文森特**：嗯，其实苦只是咖啡的刻板印象，味道是很复杂的，哪怕只是苦也有很多类型，你觉得呢？

选项：味道的回忆

- 很特别，像抽雪茄。 → Question_Vincent_01-2-1
- 虽然苦，但是像巧克力。 → Question_Vincent_01-2-2
- 能提神就好了。 → Question_Vincent_01-2-3

## 很特别，像抽雪茄 {#Question_Vincent_01-2-1}

**我**：虽然我没抽过雪茄，但这味道让我想起了学校里那些教授们经常抽的雪茄味，很厚重的苦感。

**文森特**：嗯，下次可以尝尝不同的口味。

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## 虽然苦，但是像巧克力 {#Question_Vincent_01-2-2}

**我**：第一口虽然很苦，但不是那种让人皱眉头的苦，而且过了一会儿就有点甜味，就像在嚼黑巧克力一样，很棒。

立绘R：Vincent_Agree

**文森特**：嗯~这款豆子是从苏门答腊岛那边运过来的，都快跨越半个地球了吧，我也是看中它的回甘口感才选的。你能喜欢我很高兴。

如果：affinity_taste_rewarded == false 且 coffee_feedback_done == false
增加变量：vincent_affinity = 1
设置变量：affinity_taste_rewarded = true
条件结束

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## 能提神就好了 {#Question_Vincent_01-2-3}

**我**：平时不太喝咖啡，听同学说咖啡苦感能提神，试了下果然没错，我现在精神很好哦。

**文森特**：嗯，喜欢就好，下次可以尝尝不同的口味。

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## iced_milk {#Question_Vincent_01-3}

**我**：我喝过冰拿铁，但没喝过这样的冰咖啡，很特别。

立绘R：Vincent_Normal

**文森特**：嗯，我用了水牛奶，浓缩液的做法也调整过。你觉得怎么样？

选项：味道的回忆

- 牛奶醇厚，还有一点点酒味？ → Question_Vincent_01-3-1
- 这味道太强烈了，而且杯量有点小。 → Question_Vincent_01-3-2

## 牛奶醇厚，还有一点点酒味 {#Question_Vincent_01-3-1}

**我**：这牛奶比我平时喝的醇厚得多，甚至有点像融化的冰淇淋。混着热烈的咖啡一起喝，感觉很有意思。

立绘R：Vincent_Agree

**文森特**：嗯，仔细感受的话还有一些烈酒的感觉，其实能接受这款的人并没有很多，你能喜欢的话，我倒是挺高兴的。

如果：affinity_taste_rewarded == false 且 coffee_feedback_done == false
增加变量：vincent_affinity = 1
设置变量：affinity_taste_rewarded = true
条件结束

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## 这味道太强烈了，而且杯量有点小 {#Question_Vincent_01-3-2}

**我**：牛奶是冰的，咖啡是热的，混在一起有点太强烈了，而且这一杯太少了不经喝啊。

**文森特**：嗯，确实不是大多数人能接受的设计，下次试试别的吧。

设置变量：coffee_feedback_done = true

跳转：Question_Vincent_Menu

## 这勋章一定很有意义 {#Question_Vincent_02}

**我**：很少看到咖啡馆墙上挂勋章的，这勋章对老板来说一定很有意义吧？

如果：vincent_affinity >= 2
跳转：Question_Medal_02
否则
跳转：Question_Medal_01
条件结束

## 勋章简略 {#Question_Medal_01}

立绘R：Vincent_Normal

**文森特**：（停顿了一下）嗯，是在那场战争里得到的，但不是什么值得回忆的好故事。

跳转：Question_Vincent_Menu

## 勋章详情 {#Question_Medal_02}

**文森特**：嗯，是我在那场战争里得到的，不过，是个很长的故事了。

**我**：我有点好奇，能讲讲吗？

旁白：文森特看了看你，似乎在推测你为什么要问这个问题。

立绘R：Vincent_Memory

**文森特**：（沉默了一会儿）我呢，战争期间在后勤部队，主要负责给前线送物资，当然，也包括咖啡。

**文森特**：本以为不在前线也许没那么危险，但还是小看了德军。他们经常偷袭我们的补给线，几个月下来我们……已经埋了好几个兄弟。

**文森特**：我还记得那是第二年的冬天，冷得要命。车队被包围了，我的腿在上一场战斗里受了伤，当时以为这下可能轮到别人来埋我了。

**文森特**：然后，就跟很多故事一样，在关键时候等来了救援。我记得很清楚，有个特别魁梧的士兵像堵墙一样挡在我们所有人前面。头盔都被打掉了他都守在那里，一直到其他弟兄把我拉走。我没看清他的脸，只记得是个光头。

**文森特**：我总觉得那人应该是哪支部队里的英雄。但我甚至不知道他的名字，也不知道他是不是活到了战后。我还查过法军对战争期间各种功绩的表彰记录，连一些不太起眼的事迹都有记载，却偏偏没有这一次。

旁白：文森特再次拿下墙上的勋章，用手指抚过金属表面，像是在连接回忆，然后又放了回去。

立绘R：Vincent_Normal

**文森特**：再后来嘛，上面给我们部队好多人发了勋章，但我认为这一枚是他应得的。

立绘R：无

旁白：你看到那是一枚 Croix de Guerre —— 青铜战争十字勋章。绶带上有一行小字：À la section de transport, pour courage sous le feu. 感谢运输部队在枪林弹雨下的勇气。

设置变量：clue_02_medal_story = true

跳转：Question_Vincent_Menu

## 墙上的画很特别 {#Question_Vincent_03}

**我**：我不是美术专业的，但也看得出那边墙上挂的画很特别啊。甚至和你的店都不是同一个画风。

**文森特**：哦，这幅画还挺有意思，是顾客送的。

**我**：真的吗？这幅画给我的感觉很怪。是哪位著名画家的作品吗？

立绘R：Vincent_Think

**文森特**：（思考了一下）应该不是画家吧，大概几年前，有一个看起来像是贵族的青年光顾了这里，他很喜欢我的 Le Fou parfumé。买了一些豆回去，又送了我一幅画作为礼物，就挂在那个位置。

**文森特**：后来呢，瓦西里·康定斯基先生见到了这幅画，不知为什么很激动，当场就掏出本子画了一些草稿，可能是被激发了创作灵感？然后咖啡都没顾上喝就跑出去了。

**我**：哎呦，这下很难说作者和作品到底哪个更神秘了。

设置变量：clue_04_painting_origin = true

跳转：Question_Vincent_Menu

## 关于雷米·方丹 {#cafe_question_01-1}

**我**：请问你认识雷米·方丹吗？他可能常来你们店。也许还有一个像艺术家的中年人一起。

**文森特**：哦，你说的是那个沉默寡言的年轻人和他的艺术家老师？他们是师生关系吧，我猜。

**我**：在你看来他们关系如何？他们平时聊些什么呢？

**文森特**：聊音乐，聊编曲，聊小提琴，聊职业发展。我听到的就是这些，他们两个也挺有意思，一个话不多，一个话太多。

**文森特**：关系嘛，应该不错吧。那年轻人很安静，讲话很轻，也不频繁。

设置变量：asked_remy = true

设置变量：clue_remy_vincent = true
如果：clue_remy_lucienne == true
设置变量：clue_05_remy_life = true
条件结束

跳转：Question_Vincent_Menu

## 结束对话 {#Question_Vincent_end}

立绘：无

选项：打算做什么呢？

- 找露西安聊聊。 → seat_action_01
- 离店。 → Cafe_exit

## 坐着歇会儿 {#seat_action_03}

旁白：仔细想想，加基列夫虽然是委托你找人，但一开始就给了你一笔行动资金。这么大方的委托人可不多见。

旁白：要不是他，你甚至不会来这家店消费。作为穷学生平时喝的都是廉价咖啡，这里一杯招牌款的价格顶得上你平时喝的三杯了。

旁白：至少现在，就让你好好享受一下这宁静的空闲吧。过一会儿再整理手头的线索。

旁白：然而并没有宁静多久。

**严肃的秃头中年**：我看啊，包豪斯那套东西根本成不了气候，过段时间自然会淘汰的。学生就应该在学校里好好地上课，整天跑去工厂里和那些粗人混在一起像什么样子。

**时尚的年轻人**：副会长先生，时代已经不一样了，经历过伟大战争的人们迫切需要一个新的方向，不同于以往的方向，他们需要的是对未来的希望。

**严肃的秃头中年**：要什么新的方向啊，经典美学还不够他们研究一辈子的吗？

**时尚的年轻人**：可是他们并没有遗忘经典美学，而且，他们一直致力于推广经典美学的平民化，让艺术变成普通大众都可以接受的东西，我觉得这是好事。

**严肃的秃头中年**：呵，我可不觉得，凡夫俗子懂什么艺术。就比如你背后墙上那幅画，没经过十年八年的专业训练，能看懂一点皮毛吗？

旁白：年轻人回头看了一眼背后墙上的画，视线凝固了几秒。再转回头去时并没有接话茬，停顿了一下继续说。

**时尚的年轻人**：可是……艺术就是从生活里来的，艺术也会立足于技术。工厂里的粗人也能感受到艺术，只是他们没有经过系统的学习，无法顺利地表达出来而已。

**严肃的秃头中年**：你年纪轻轻的怎么这么固执，我要走了，你随便吧。

旁白：秃头中年起身离去。

如果：found_painting == false
跳转：seat_action_03-1
否则
跳转：seat_action_03-2
条件结束

## 现在发现画 {#seat_action_03-1}

背景：Cafe_Corner

旁白：画？什么画？你疑惑地朝后望去。视线落到了墙上的一幅画上。

展示道具：Composition Minus One

设置变量：clue_03_painting = true

设置变量：found_painting = true

旁白：鲜艳的红、橙、黄与深沉的蓝、紫、黑交织在一起，几何图形之间穿插着方向各异的线条与曲线。

旁白：这幅画仿佛有着自己的节奏。你的视线不由自主地在不同的色块之间游移，却始终找不到一个适合停留的地方。

旁白：不知为什么，盯着它看久了，你开始感到一丝不适。

旁白：你收回视线，整理思路。

跳转：seat_action_03_end

## 已经见过画 {#seat_action_03-2}

旁白：从那个年轻人的表情来看，似乎他也和你有相似的体会。

跳转：seat_action_03_end

## 休息后 {#seat_action_03_end}

选项：打算做什么呢？

- 找露西安聊聊。 → seat_action_01
- 去吧台和老板聊聊。 → seat_action_02
- 离店。 → Cafe_exit

## 离店 {#Cafe_exit}

立绘：无

背景：Cafe_Outdoor_Grey

旁白：你推门离开了咖啡馆。回想起来，这段时间似乎过得比预想的要快。

跳转：Cafe_Leave

## 店外 {#Cafe_Leave}

旁白：你盘算着接下来的行动，直到被一声惊呼打断。

旁白：在你面前有一个倒在地上的中年人，身体还在抽搐，嘴里发出含糊不清的声音，脸上的皮肤在以肉眼可见的速度收缩、枯萎。

旁白：很快他就彻底不动了，只剩跪在旁边的妇人惊慌失措。她语无伦次地请求你帮助，而你僵在原地有些愣神。

旁白：因为你见过这样的死法。

旁白：就在三天前的 Étoile montante 宴会上，那个在雷米的表演结束后突然暴毙的老人，死状和眼前这人一模一样。

设置变量：clue_01_same_death = true

跳转：Demo_End

## DEMO结束 {#Demo_End}

旁白：DEMO到此结束，感谢你的时间。

