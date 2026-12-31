const [recs,images,caps,titles]=[[{"name":"读经","desc":"第一场 · 两次呼喊","ref":2,"id":1,"cast":"1951 · D. Mitropoulos / 纽约爱乐","loc":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29],"cues":[0.0,4.63,9.21,13.27,19.09,22.37,25.18,29.65,40.82,45.34,49.92,54.44,60.02,64.52,69.86,74.72,79.72,84.97,87.73,89.15,90.76,92.33,94.48,95.32,98.5,100.15,101.08,103.48,107.12,111.72]},{"name":"祈求","desc":"第一场 · 从故事到祷告","ref":2,"id":2,"cast":"1951 · D. Mitropoulos / 纽约爱乐","loc":[30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62],"cues":[0.0,3.42,7.57,12.99,17.79,21.27,22.62,28.82,36.25,40.85,46.81,48.69,50.61,52.48,54.7,57.4,58.99,60.66,65.46,71.0,75.28,80.97,87.62,94.25,97.68,101.16,104.16,105.8,107.16,110.34,112.54,113.23,116.97,118.99]},{"name":"池边","desc":"第二场 · 谁在发抖","ref":2,"id":3,"cast":"1951 · D. Mitropoulos / 纽约爱乐","loc":[63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87],"cues":[0.0,1.39,3.7,8.08,11.92,14.26,17.5,20.82,24.13,27.14,31.14,39.24,45.22,48.2,52.18,57.34,61.17,66.89,68.89,71.46,74.53,77.67,80.79,84.07,86.72,90.96]},{"name":"酒馆","desc":"第三场 · 谁打断了歌","ref":2,"id":4,"cast":"1951 · D. Mitropoulos / 纽约爱乐","loc":[88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136],"cues":[0.0,1.2,3.29,5.34,6.88,8.86,11.1,13.37,15.62,16.87,18.17,20.51,21.28,22.82,23.71,26.34,28.6,31.05,35.35,40.57,42.2,46.17,48.32,50.03,54.19,57.23,57.85,59.99,62.15,64.59,67.21,71.23,73.41,77.66,80.6,82.64,85.48,89.07,92.46,95.81,99.01,102.84,105.95,108.77,112.15,114.5,116.23,119.32,121.09,123.04]},{"name":"木马","desc":"第五场 · 圆圈歌与死讯","ref":2,"id":5,"cast":"1951 · D. Mitropoulos / 纽约爱乐","loc":[137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164],"cues":[0.0,4.32,7.93,11.63,13.99,16.72,18.95,20.99,26.18,29.6,33.14,36.02,37.67,40.72,44.85,48.38,50.99,54.07,57.88,62.47,64.66,67.64,72.57,77.02,82.02,87.98,94.15,100.17,111.0]}],[{"pg":"声乐谱 181 页","mask":42.94,"k":0,"w":813,"h":510,"x":[0,22.509,30.996,100]},{"pg":"声乐谱 181 页","mask":41.79,"k":3,"w":1506,"h":603,"x":[0,41.235,76.892,100]},{"pg":"声乐谱 181 页","mask":38.1,"k":6,"w":1494,"h":630,"x":[0,52.41,100]},{"pg":"声乐谱 182 页","mask":44.44,"k":8,"w":1497,"h":594,"x":[0,18.637,32.265,60.721,100]},{"pg":"声乐谱 182 页","mask":37.99,"k":12,"w":1482,"h":687,"x":[0,36.032,66.194,100]},{"pg":"声乐谱 182 页","mask":32.48,"k":15,"w":1482,"h":702,"x":[0,40.283,100]},{"pg":"声乐谱 183 页","mask":41.15,"k":17,"w":1527,"h":678,"x":[0,41.061,57.957,100]},{"pg":"声乐谱 183 页","mask":38.65,"k":20,"w":1518,"h":621,"x":[0,31.028,61.265,100]},{"pg":"声乐谱 183 页","mask":33.19,"k":23,"w":1521,"h":687,"x":[0,64.497,100]},{"pg":"声乐谱 184 页","mask":27.98,"k":25,"w":1467,"h":729,"x":[0,29.039,58.896,75.051,100]},{"pg":"声乐谱 184 页","mask":40.8,"k":29,"w":1506,"h":603,"x":[0,39.243,68.327,100]},{"pg":"声乐谱 184 页","mask":36.6,"k":32,"w":1497,"h":582,"x":[0,53.106,75.351,100]},{"pg":"声乐谱 185 页","mask":37.02,"k":35,"w":1521,"h":624,"x":[0,56.016,100]},{"pg":"声乐谱 185 页","mask":47.55,"k":37,"w":1518,"h":612,"x":[0,33.794,65.613,100]},{"pg":"声乐谱 185 页","mask":35.22,"k":40,"w":1479,"h":690,"x":[0,46.856,100]},{"pg":"声乐谱 186 页","mask":0.58,"k":42,"w":1485,"h":519,"x":[0,100]},{"pg":"声乐谱 186 页","mask":28.15,"k":43,"w":1500,"h":906,"x":[0,46.6,70.8,92.6,100]},{"pg":"声乐谱 186 页","mask":46.03,"k":47,"w":1497,"h":567,"x":[0,33.467,62.725,100]},{"pg":"声乐谱 187 页","mask":29.8,"k":50,"w":1179,"h":735,"x":[0,58.524,100]},{"pg":"声乐谱 187 页","mask":29.8,"k":52,"w":648,"h":735,"x":[0,100]},{"pg":"声乐谱 187 页","mask":37.5,"k":53,"w":1521,"h":600,"x":[0,58.185,80.868,100]},{"pg":"声乐谱 187 页","mask":37.81,"k":56,"w":1536,"h":603,"x":[0,29.883,53.516,86.328,100]},{"pg":"声乐谱 188 页","mask":26.07,"k":60,"w":780,"h":771,"x":[0,71.923,100]},{"pg":"声乐谱 193 页","mask":43.03,"k":62,"w":1125,"h":753,"x":[0,18.933,50.4,72.267,100]},{"pg":"声乐谱 194 页","mask":43.14,"k":66,"w":1521,"h":897,"x":[0,28.402,49.112,79.29,100]},{"pg":"声乐谱 194 页","mask":33.04,"k":70,"w":1512,"h":1035,"x":[0,27.183,33.73,65.873,82.341,100]},{"pg":"声乐谱 195 页","mask":36.28,"k":75,"w":1527,"h":984,"x":[0,20.039,45.776,71.513,100]},{"pg":"声乐谱 195 页","mask":41.46,"k":79,"w":1530,"h":861,"x":[0,26.275,51.373,76.471,100]},{"pg":"声乐谱 196 页","mask":38.01,"k":83,"w":1536,"h":876,"x":[0,30.859,74.805,100]},{"pg":"声乐谱 196 页","mask":0.0,"k":86,"w":1512,"h":564,"x":[0,100]},{"pg":"声乐谱 199 页","mask":26.76,"k":87,"w":843,"h":852,"x":[0,100]},{"pg":"声乐谱 199 页","mask":32.32,"k":88,"w":1530,"h":984,"x":[0,41.961,69.412,100]},{"pg":"声乐谱 200 页","mask":26.58,"k":91,"w":1530,"h":948,"x":[0,27.647,50.98,72.745,100]},{"pg":"声乐谱 200 页","mask":32.73,"k":95,"w":1518,"h":990,"x":[0,21.542,38.933,66.403,100]},{"pg":"声乐谱 201 页","mask":31.74,"k":99,"w":1539,"h":1002,"x":[0,30.799,41.52,67.251,100]},{"pg":"声乐谱 201 页","mask":36.04,"k":103,"w":1536,"h":924,"x":[0,47.656,74.414,100]},{"pg":"声乐谱 202 页","mask":32.07,"k":106,"w":1530,"h":711,"x":[0,24.902,54.706,68.431,100]},{"pg":"声乐谱 202 页","mask":56.86,"k":110,"w":1530,"h":1224,"x":[0,36.667,64.902,80.0,100]},{"pg":"声乐谱 203 页","mask":49.31,"k":114,"w":1545,"h":432,"x":[0,27.573,40.388,57.864,81.553,100]},{"pg":"声乐谱 203 页","mask":46.63,"k":119,"w":1542,"h":489,"x":[0,48.444,73.735,100]},{"pg":"声乐谱 203 页","mask":54.9,"k":122,"w":1530,"h":1011,"x":[0,34.51,64.51,100]},{"pg":"声乐谱 204 页","mask":23.26,"k":125,"w":1515,"h":1032,"x":[0,33.663,62.97,100]},{"pg":"声乐谱 204 页","mask":41.56,"k":128,"w":1521,"h":924,"x":[0,47.929,66.075,79.684,100]},{"pg":"声乐谱 205 页","mask":54.42,"k":132,"w":1521,"h":678,"x":[0,25.049,45.365,72.387,100]},{"pg":"声乐谱 229 页","mask":41.3,"k":136,"w":1551,"h":966,"x":[0,52.611,100]},{"pg":"声乐谱 229 页","mask":42.07,"k":138,"w":1542,"h":984,"x":[0,49.222,71.984,100]},{"pg":"声乐谱 230 页","mask":38.25,"k":141,"w":1488,"h":549,"x":[0,37.097,52.823,100]},{"pg":"声乐谱 230 页","mask":35.63,"k":144,"w":1497,"h":741,"x":[0,37.876,64.128,84.569,100]},{"pg":"声乐谱 230 页","mask":37.22,"k":148,"w":1479,"h":669,"x":[0,20.081,37.323,67.951,100]},{"pg":"声乐谱 231 页","mask":39.73,"k":152,"w":1512,"h":657,"x":[0,27.183,40.476,58.929,68.056,100]},{"pg":"声乐谱 231 页","mask":0.0,"k":157,"w":1560,"h":606,"x":[0,36.538,69.231,100]},{"pg":"声乐谱 231 页","mask":0.0,"k":160,"w":1530,"h":708,"x":[0,39.02,68.627,81.765,100]}],[["乐队","先看最上方的休止符。玛丽还在翻书，低处的弦声先响起来。"],["乐队","中提琴接进来。跟这条上行的线，等玛丽的第一个字。"],["玛丽·念","gesprochen，念出来。看符干上的小叉。她把开头几个字放得很近，读到「欺骗」略停。"],["玛丽·念","读到「在他口中」，上方写着 rit.。字与字渐渐分开，末尾有一小段空白。"],["玛丽·唱","gesungen，唱出来。叉记号消失了。听 Herr 的元音一下亮起来，这句话是她自己的祷告。"],["玛丽·唱","第二次喊「主啊，上帝」，先把 Herr 抬得更高，Gott 跨到下一行。"],["玛丽·唱","「别看我！」在三个短字后，最后的 an 又拖出去。试着跟唱这一小段下行。"],["乐队","她的声音停了。听下方的音符从密集到疏落，直至几乎听不见。"],["乐队","第一变奏。她又翻起书来。先听高处的长音，等上方再出现 gesprochen。"],["乐队","这次从高处往下走。留意人声要等到下一小节的后半才进入。"],["玛丽·念","「法利赛人……」先听 Aber 两个音节间的一点间隔，再听连在一起的三个短音。"],["玛丽·念","「把一个女人带到他面前。」听她把同样几个字的高低和轻重换了一遍。"],["玛丽·念","说完「行淫时被捉住的」，她停住。下面的和声还在变化。"],["玛丽·念","「耶稣却说……」声音又从较高处下来。看符干，引用另一个人的话仍然用叉记号。"],["玛丽·念","「我也不定你的罪。」下面的声音渐弱。听她留在句尾的那口气。"],["玛丽·念","「去吧，以后不要再犯罪。」她把后几个字越说越快，直到休止符截断句子。"],["玛丽·唱","gesungen 又出现了。Herr 连过两音，Gott 短促落下。和第一次祈求相比，这次少了哪半句话？"],["乐队","换成三八拍。谱上写着孩子往玛丽身上靠，先听两次短小的高音。"],["玛丽·唱","她在这一小节快结束时才开口。一个很短的冠词 Der 把声音送到下一拍。"],["玛丽·唱","「这孩子……」这句急得像说话。看看这里的符干，与经文开头的小叉有什么区别？"],["玛丽·唱","「刺痛了我的心。」几个短音顶到高处，Herz 随即落下。"],["玛丽·唱","Fort！谱上让她把孩子推开。听一个字怎样切断乐队连续的短音。"],["玛丽·唱","在小节末尾，她又起了一个短音。跟着这个字跨到下一行。"],["玛丽·唱","她唱到「在太阳底下」。听长音怎样把刚才一连串急促的字隔开。"],["玛丽·唱","Sonne 的末尾向上挑，有重音。下方的短音一直没有停。"],["乐队","谱上标着 rit.，随即又有 plötzlich milder，突然柔和下来。"],["玛丽·唱","「不，过来！」这两下很近。对听刚才的 Fort，母亲换了主意。"],["玛丽·唱","「过来呀。」第二次把 her 拉长了。谱上写着把孩子拉到身边。"],["玛丽·唱","「到我这儿来。」在这版录音里，最后几个字轻得很。再往下，讲故事要换一种声音。"],["玛丽·念","Es war einmal，故事的开头。上方又是 gesprochen。她对着孩子念，声音和刚才读经时一样吗？"],["玛丽·念","「有个穷孩子。」她念到 Kind，停了一下。钢琴缩谱里，低处的音还在往前移。"],["玛丽·念","没有父亲，也没有母亲。听 Vater 和 Mutter 两次重读，后一次抬得更高。"],["玛丽·念","「全死了。」一个短短的 war 后面接着较重的音节。符干上的叉仍在。"],["玛丽·念","「世上一个人也没有。」她在几个音上来回走，句末 Welt 稍稍拖住。"],["玛丽·念","她没等下面的音型收住，又接了半句。注意最后一个字还没有念完。"],["玛丽·念","「挨饿，哭泣。」这几个字在录音里带出明显的音高起伏。听到旋律感时，再看谱上的叉。"],["玛丽·念","「白天，黑夜。」一字一顿。听完 Nacht，数一数还等了多久才有下一句话。"],["玛丽·念","「因为它在世上再没有人……」她把声音放轻，讲到一半就忘了往下讲。"],["玛丽·念","停在 Welt。谱上用一串点把这句话悬在那里，乐队的音却没有断。"],["玛丽·唱","看右边的 gesungen 和强音记号。一个短促的 Der 把她从故事带回眼前。"],["玛丽·唱","「弗兰茨没来。」名字在高处，后面几个字一下子滑下去。听她换气的位置。"],["玛丽·唱","「昨天没来，今天也没来。」两个 nit 都很短，中间各有休止。"],["乐队","上方换成器乐声部。下面的音符越走越快，玛丽要回去找经文了。"],["玛丽·唱","「书上怎么写的？」听 Wie 从高处起，一串音很快往下走。"],["玛丽·唱","她要找的是抹大拉的玛利亚。看下方密密的和弦，和上面渐慢的音节。"],["玛丽·唱","Magdalena 的尾音落下来。眼睛跟着最上面的一行走到延长号。"],["停顿","谱上是 lang，长停。在这几秒里，先把刚才高声发问的音色记在耳朵里。"],["玛丽·半","mit etwas Gesangstimme，略带歌声地读。看符干上的斜划，再听她念「跪在他脚前」。"],["玛丽·半","「哭了。」下面也响起刚才那条线。人声停下，模仿它的声部仍在继续。"],["玛丽·半","「亲吻他的双脚。」从 küsste 一直听到 Füße。哪几个元音在音高上停留得最久？"],["玛丽·半","「用眼泪沾湿了他的脚。」上方仍是斜划。她一个字比一个字念得重。"],["玛丽·半","「又用香膏抹了。」听 Salben 的最后一个音。她还在念书里的女人，下一句要说自己了。"],["玛丽·唱","ganz gesungen，完全唱出。她捶着胸口喊 Heiland！斜划消失了，声音一下子冲到高处。"],["玛丽·唱","「我愿为你抹脚。」这回是 ich，我。留意她把自己的愿望唱得有多快。"],["乐队","人声一停，下面写着 Singstimme fortsetzend，接续歌声。试着把这条旋律接着哼下去。"],["玛丽·唱","第二声 Heiland 从高处起，第一个音一直连到下一行。"],["玛丽·唱","同一个称呼，这次第二个音也留了很长时间。她还没有说出求什么。"],["玛丽·唱","「你曾怜悯她。」听这句话从高处一步步下来。"],["玛丽·唱","ihrer，指经文里的女人。她刚唱完 erbarmt，就又要从同一个词起头。"],["玛丽·唱","休止之后又一个 er-，把请求牵到下一行。"],["玛丽·唱","「也怜悯我吧！」从她到我，只换了几个字。听最后的 meiner 怎样往上翻。"],["乐队","谱上写着幕缓缓落下。歌声收住，乐队的长音还留在高处。"],["沃采克·唱","末尾一个 nicht，接着是两个休止。看下方的男声谱表，等他把下一句轻轻吐出来。"],["沃采克·唱","Was zitterst？「你怎么发抖？」听起来几乎是说话。放大看，三个音都没有读经时的小叉。"],["玛丽·唱","「夜露下来了。」换到上面的女声谱表。她的几个音比他的问句舒展得多。"],["沃采克·唱","他低声自语，音拖在 kalt 上。把它与刚才三个一掠而过的短音连起来听。"],["沃采克·唱","「冷透的人就不会再冷了。」声音一度咬紧，字和字靠得很近。"],["沃采克·唱","「明早的露水……」高低起伏收窄。她还没有回答，上方是整小节的休止。"],["沃采克·唱","「不会冻着你了。」听最后的 frieren 怎样收住，玛丽的声音随后抢进来。"],["玛丽·唱","「你说什么？」这一次问话归了女声。三个短音连起来，问句压在小节末尾。"],["沃采克·唱","Nix，一个字。「没什么。」他把元音拖住，尾辅音才露出来。上方写着要尽可能地慢。"],["停顿","langes Schweigen，长久的沉默。听刚才的尾音消失，等乐队下一次进入。"],["乐队","人声空了，低处的一声慢慢浮起来。谱上两行人声都还在休止。"],["乐队","下面的声音越来越亮。看最上方，玛丽还在等两个休止过去。"],["玛丽·唱","「你看那……」相隔很远的两个字。她把话头引向月亮。"],["玛丽·唱","唱到 Mond，后面的 roth 又分成几个短音，像一句话忽然被绊了一下。"],["玛丽·唱","听 auf 到 geht 的音高变化。她说的是红月亮，沃采克听见的却是另一幅景象。"],["沃采克·唱","「像一块沾了血的铁。」男声从低处起，越唱越响。下面密集的和弦跟着抬头。"],["沃采克·唱","把 Eisen 两个音节听完。接下来，最先开口的人会重复之前听过的问句。"],["玛丽·唱","Was zitterst？这次是玛丽问他。三个音挤得更紧了。和他问时一样，符干上没有叉。"],["乐队","她看见了刀。问完马上休止，乐队在空出来的地方突然窜上去。"],["玛丽·唱","「你要干什么？」谱上写着她跳起来。两个极短的音之后，留下大半行的休止。"],["沃采克·唱","「我不行，玛丽……」他猛地把声音推高。听名字过后，重音怎样落到下面。"],["沃采克·唱","「别人也休想！」几个字挤在短音里。上方的声部即将越过男声。"],["玛丽·唱","听来像一声尖叫。谱上却用高音、连线和时值写出这声呼喊，试着跟到它向下落的一刻。"],["乐队","玛丽的声音已经断掉，下面还有一长串短音接着往下冲。"],["乐队","谱上写着玛丽倒下。刚才的呼喊没有再回来，听乐队怎样把速度放慢。"],["沃采克·唱","听钢琴最后几下。沃采克让琴手停下来，自己的歌却在小节线前抢进来。"],["沃采克·唱","「三个骑士……」看三连音。他把一个个字唱得很清楚，像在讲一则人人都知道的故事。"],["沃采克·唱","唱到莱茵河边，原本连在一起的音节松开了。听下面和弦的重音。"],["沃采克·唱","骑士走到一家旅店。这行末尾又是一组三连音，从这里跨到下一行。"],["沃采克·唱","唱完进店，听最后一个字收得多快。乐队的声音开始拉长。"],["沃采克·唱","Etwas ruhiger，稍微平静。他学起女店主的口吻，说自家的酒好。"],["沃采克·唱","「我的啤酒清。」和上一句并排听，哪个字正好落在三连音中间？"],["沃采克·唱","又一句「我的……」，这次说到小女儿。听音区怎样抬上去。"],["沃采克·唱","「躺在……」话到这里停了。后面的省略号正好给下一个重音留出空隙。"],["沃采克·唱","Verdammt！歌断在半截。这个骂声写了明确的音高和强音，听它怎样把歌的拍子撞开。"],["沃采克·唱","「来，玛格丽特！」他跳起身。刚才说故事的声音一下变成招呼人的口吻。"],["钢琴","Schnellpolka，快速波尔卡。看中间一层，台上的钢琴重新响了。"],["钢琴","人声休止。试着跟下面的短音拍手，留意这一串急促的节奏会停在哪里。"],["钢琴","上方写着突然站住，钢琴在这里断了。"],["沃采克·唱","「过来坐这儿。」几个字紧接着迸出来。听前半句怎样从刚才的舞步里挣脱出来。"],["沃采克·唱","最后一声 Margret 才拉长。把这个名字记住，他马上还会再叫一次。"],["乐队","上方交代他把她带到桌边。声音慢下来，低处的音型继续移动。"],["沃采克·唱","又是 Margret。这次相邻两音用连线牵住，一个名字占去的时间长多了。"],["沃采克·唱","「你好热。」最后一个 heiß 横在下面的和弦上。等他下一句说出相反的字。"],["乐队","他松开她。乐队几个音挤在一起，男声还没进来。"],["沃采克·唱","「等着吧。」声音沉下来。听 nur 拖住的那一口气。"],["沃采克·唱","接下来的字很短。听下面的短音怎样追上来。"],["沃采克·唱","kalt，冷。这个字在池边也出现过。听他这一次把它放在多长的一条线上。"],["沃采克·唱","「会冷的。」低处的乐队顺着最后一个字往下走，接着留出空当。"],["沃采克·唱","「你不会唱歌吗？」下方的音节短而分明，女声已经在上方等着开口。"],["玛格丽特·唱","女声用一个弱起接过问句。她是用什么方式答他的？"],["玛格丽特·唱","她唱起施瓦本的歌。舞台上的钢琴跟进来，听它与歌声的起点差了多少。"],["玛格丽特·唱","唱到地方名的尾音，下面的钢琴把拍子托住。留意下一次起音前的小空隙。"],["玛格丽特·唱","「我不喜欢。」刚才的长音后头，几个字挤在一起，像说出一个俏皮的回答。"],["玛格丽特·唱","她唱到长裙。rall. 开始了，听每个字之间的距离如何拉开。"],["玛格丽特·唱","末尾几字落在高处。下面的钢琴先收住，歌声也在休止符前刹住。"],["玛格丽特·唱","速度恢复。Denn 把半句话引到下一行，像要解释刚才的回答。"],["玛格丽特·唱","又唱「长裙」。把这两个字和前一次并排听，重音的位置一样吗？"],["玛格丽特·唱","她把「尖头鞋」唱得短而清楚。沃采克过一会儿会抓住最后这个字。"],["玛格丽特·唱","句子又在渐慢中拖开。等着听她把答案揭出来。"],["玛格丽特·唱","「女仆才穿呢。」最后几个音一收，钢琴也让出了位置。"],["沃采克·唱","Nein！「不，不要鞋。」他忽然插话。把这个重音和他唱骑士之歌时的咒骂对听。"],["沃采克·唱","「光着脚也可以……」节拍放宽，重音一个个砸下来。话虽短，唱得格外长。"],["沃采克·唱","「下地狱！」上面几个音绕着 Hölle，下面密集的和弦还在反复。"],["沃采克·唱","「今天我想打架！」听他怎样把最后一个词单独拎出来，拖在高处。"],["沃采克·唱","同一个词再来一次。下面越响，上面几个字咬得越重，随后突然撤空。"],["玛格丽特·唱","「可是，你……」她的声音低而轻。注意三连音间的空隙，上一句的喊声到哪里去了？"],["玛格丽特·唱","「手上是什么？」听 Hand 落下之后，乐队跟着收住。"],["停顿","kurzer Halt，短停。两个人都不出声了。等男声先打破这一下沉默。"],["沃采克·唱","「我？我？」两次都只有一个字，第二次向上挑。对方没有接着解释。"],["玛格丽特·唱","「红的！」一个短字后面留着休止。听它和下一次开口相隔多久。"],["玛格丽特·唱","Blut！只一个字，元音却唱过好几个音，越过小节线。"],["沃采克·唱","「血？血？」男声把她拖长的字缩成两次发问。上方的尾音还未完全散去。"],["玛格丽特·唱","「当然。」她把回答拆成两个音节。把前后三个人声入口放慢，听一个字怎样在两人之间传递。"],["孩子们·唱","第五场。乐队先跑起来，孩子们接着唱圆圈歌。留意上面相邻两音，和下面的八分音符。"],["孩子们·唱","童声把一个音拖得很长，下面还在不停地换音。可以跟着下方均匀地数拍。"],["孩子们·唱","圆圈歌从头再来。和第一次对听，找一找这回唱到哪一个音就停了。"],["孩子们·唱","一群孩子跑来。歌在重音上被截断，上方写着中止歌唱和游戏。"],["孩子·说","「喂，凯特！玛丽她……」看 gesprochen。这一次台词直接印在谱表之间，没有逐字配上的音符。"],["孩子·说","「怎么了？」台词写在谱表上方。跟着听下面连续短音，看问话落在什么位置。"],["孩子·说","「你不知道？」另一个孩子抢着答。比较两句说话的速度，不必替每个字去找音高。"],["孩子·说","「他们都已经跑出去了。」说话声停住，乐队高处露出了一条柔和的线。"],["孩子·说","第三个孩子转向玛丽的儿子。「你！你妈妈死了。」他把 Du 单独说出来。下面的声音还在走。"],["乐队","没有回答。弦乐在弱奏中拖长，先前的脚步声似乎慢下来了。"],["乐队","回到原速。上面的休止还在，注意这一行最右端冒出的两个小音符。"],["儿子·唱","Hopp, hopp！孩子还在骑木马。刚才的死讯只有台词，他的两声吆喝却标了音高和节奏。"],["儿子·唱","从高到低，又是两对。听两声之间的缝隙，再听下面的乐队怎样也跟着跳。"],["孩子·说","另一个孩子问「她在哪儿？」注意孩子的吆喝写在上方，问话印在下面。"],["孩子·说","「就在外边，路旁……」声音断断续续，下面的乐队已经连成一条长线。"],["孩子·说","「靠近池塘。」他们说出了地点。儿子的声部在上面，仍是一整小节的休止。"],["孩子·说","「来呀，去看！」其他孩子跑了出去。听这版里还夹着一阵应声。"],["乐队","上面的声部空着。低处一串音逐渐慢下来，和刚才孩子们说话的速度脱开。"],["乐队","只剩玛丽的孩子。看他下一次要唱的两个音，方向和第一次一样吗？"],["儿子·唱","又是 Hopp, hopp！仍旧从高到低。把第一次和第二次交替播放，听两次背后的声音。"],["儿子·唱","又唱了两对。最后一声后面紧接着休止符，乐队在下面继续。"],["乐队","谱上写着他独自迟疑片刻。听低处的旋律刚迈开一步，又稍稍往回收。"],["乐队","他骑着木马去追别的孩子。听刚才的起伏在更高的声部里出现。"],["乐队","速度渐渐回到开头。再找圆圈歌下面那些匀速的八分音符，这一次上面没有人唱了。"],["乐队","senza rit.，不要渐慢。上方两手持续跑动，下方的和弦隔一段才换一次。"],["乐队","听长音再一次浮起来。试着沿着上面的短音数拍，速度有跟着音量一起减下去吗？"],["乐队","短音还在照常往前，下面的音越来越轻。留意谱上最右边的双纵线。"],["乐队","最后一组和弦收住。回去听孩子们第一次开口，找一找从开头一直走到这里的节奏。"]],["低弦","独奏","读经","放慢","呼主","再呼","躲避","余音","翻书","小提琴","再读","带来","罪名","引语","宽恕","别再犯罪","再祷","孩子靠近","弱起","孩子","刺痛","走开","转身","日光","高处","缓下","回来","招手","身边","从前","穷孩子","父母","死了","世上","接续","饥饿","日夜","半句","停住","打断","弗兰茨","没来","翻找","怎么写","寻找","名字","长停","带唱","哭泣","亲吻","泪水","膏油","救主","我愿","接腔","再唤","拖腔","怜悯","她","再求","也怜悯我","落幕","犹豫","他问","夜露","冷","不再冷","晨露","冻着","听见","没什么","沉默","长音","等待","抬头","月亮","升起","铁","血色","她问","刀","要什么","我没有","别人","尖叫","坠落","倒下","起拍","骑士","莱茵","旅店","进店","酒好","酒清","女儿","半截","咒骂","叫人","快舞","舞步","刹住","坐下","名字","落座","再叫","热","松手","等着","也会","变冷","收尾","邀歌","接话","施瓦本","乡音","不喜欢","长裙","不穿","因为","再唱","尖鞋","谁穿","女仆","不要鞋","赤脚","地狱","打架","重复","看手","手上","短停","我","红","血","反问","当然","圆圈歌","延长","重来","闯入","叫住","什么事","不知道","都去了","报信","等回答","恢复","木马","又两对","在哪儿","路旁","池塘","去看","跑远","独自","再骑","最后两对","迟疑","追去","远去","余下的拍子","渐弱","最后一行","终止"]];
export function mount({offline=false,article,h,at,cue,unlock,node}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids),btn=(v,f,c='')=>h('button',{class:c,type:'button',onclick:f},v),press=(b,x)=>b.setAttribute('aria-pressed',String(x));
 const dlg=h('dialog',{class:'bells408 voice435','aria-label':'傅薪颖《“灵魂”深处听惊雷》'});
 const urls=[],request=new AbortController(),audio=h('audio',{controls:true,preload:'auto'});
 let cur,idx=0,mode='',rate=1,frame,seq=[],part=0,ready,dead=false,wide=false,cc=true,repeat=false,epoch=0,serial=0;
 const stage=el('div','b-stage'),sub=el('span','b-subtext'),pos=el('strong','b-pos'),msg=el('div','b-status');
 const passages=[[1,'前奏'],[3,'读经'],[5,'呼主'],[9,'翻书'],[14,'引语'],[17,'再祷'],[18,'推开'],[26,'叫回'],[30,'故事'],[36,'挨饿'],[40,'弗兰茨'],[44,'翻找'],[48,'带唱'],[53,'救主'],[56,'再唤'],[60,'求怜悯'],[63,'他问'],[65,'夜露'],[70,'反问'],[72,'沉默'],[75,'红月'],[80,'她问'],[83,'答话'],[85,'尖叫'],[88,'骑士'],[96,'咒骂'],[99,'快舞'],[105,'冷热'],[112,'邀歌'],[119,'尖鞋'],[124,'插话'],[129,'血迹'],[137,'游戏歌'],[140,'中断'],[145,'报信'],[148,'木马'],[150,'池塘'],[153,'跑开'],[156,'再骑'],[158,'尾声']];
 const jumps=passages.map(([q,v])=>btn(v,()=>{if(!cur)return;reset();go(q)},'v-jump'));
 const sel=h('select',{'aria-label':'选择片段',onchange:()=>{if(!cur)return;const play=!audio.paused;reset();const t=recs[+sel.value-1];show(t.id,t.loc[0],play)}},recs.map(t=>h('option',{value:t.id},t.name+' · '+t.desc)));
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;audio.playbackRate=rate}},[.5,.65,.75,1,1.25,1.5].map(n=>h('option',{value:n,selected:n===1},n+'×')));
 const lists=[
 ['玛丽 · 念、带唱、全唱',[[1,3,5],[2,48,51],[2,53,55]],'同一个人，三种写法。听玛丽怎样从念经文，转到略带歌声地读，最后放声唱出「救主啊」。'],
 ['祷告 · 她和我',[[2,51,53],[2,53,55],[2,58,63]],'开始说的是书里的女人。听到哪个词，才知道玛丽在为自己求情？'],
 ['池边 · 两次「你怎么发抖」',[[3,63,65],[3,80,83]],'同一句话由他问出，再由她问回来。放慢到半速，比较两个问句的最后一个音。'],
 ['酒馆 · 两次打断歌声',[[4,94,99],[4,121,126]],'第一次沃采克打断自己的歌，第二次他打断玛格丽特。听前一句停在哪个字上。'],
 ['孩子 · 歌、说话和木马',[[5,139,143],[5,145,150],[5,156,158]],'先听圆圈歌被打断，再听没配音符的报信。两声像吆喝的 Hopp，谱上怎么写？'],
 ['两次读经 · 同一句呼求',[[1,3,8],[1,15,18]],'两次从有叉的符干转到普通音符。听第二次「主啊」之后，消失了哪一句？'],
 ['母亲 · 走开与回来',[[1,20,23],[1,26,30]],'赶走孩子只用一个字，叫他回来却叫了好几遍。听她怎样把一个字唱得越来越轻。'],
 ['半截故事 · 两个名字',[[2,38,43],[2,44,48]],'她忽然想起弗兰茨，又去经文里找抹大拉的玛利亚。两次念到名字前各停了多久？'],
 ['同样标着 gesprochen',[[1,3,5],[2,30,33],[5,140,144]],'念经文、讲故事和孩子们说话都标了 gesprochen。哪一处没有给每个音节配音符？'],
 ['两次「救主」 · 谁接了腔',[[2,53,55],[2,55,59]],'第一句落下后，先别等玛丽。看下方哪个声部接续她的旋律，再听她第二次开口。'],
 ['从发问到尖叫',[[3,64,65],[3,80,83],[3,85,87]],'听来像说话和尖叫的几处，谱上都写出了音高。再找一找，哪里有读经时的小叉？'],
 ['一个名字 · 两次叫法',[[4,102,104],[4,105,107]],'把两次 Margret 并在一起，听每个音节占的时间怎样变长。'],
 ['「血」字的长短',[[4,132,135],[4,135,137]],'玛格丽特把 Blut 拖过小节线。沃采克接过同一个字，唱了几次？'],
 ['两次木马 · 谁还在旁边',[[5,148,151],[5,156,159]],'音高和节奏几乎照旧。听第一次吆喝后谁接话，第二次又剩下谁。'],
 ['五段连听',[[1,1,30],[2,30,63],[3,63,88],[4,88,137],[5,137,165]],'选听第三幕第一、二、三、五场。留意同是短促的人声，读经、问话和骑木马分别怎么记谱。']
 ];
 const menu=h('select',{'aria-label':'选择对听段落',onchange:()=>{if(seq.length){halt();reset()}}},lists.map(([v],i)=>h('option',{value:i},v)));
 const zoom=btn('放大谱面',()=>{wide=!wide;press(zoom,wide);zoom.textContent=wide?'还原谱面':'放大谱面';stage.classList.toggle('b-wide',wide);if(cur)focus()});
 const caption=btn('解说字幕',()=>{cc=!cc;sub.hidden=!cc;press(caption,cc)},'b-cc');press(caption,true);
 const bar=btn('循环此处',()=>loop('bar')),clip=btn('循环本段',()=>loop('clip')),again=btn('循环对听',()=>{repeat=!repeat;press(again,repeat);if(repeat&&!seq.length)chain()});
 const page=el('small','q-page'),note=el('span','q-note'),heading=el('div','q-heading',page,note);
 const grid=el('div','q-grid'),pane=el('div','q-pane'),side=el('div','q-side');
 const hint='傅薪颖《“灵魂”深处听惊雷》';
 const meter=el('span','f-time');
 const pairs=[[1,9],[2,10],[3,5],[4,17],[5,3],[6,17],[7,22],[11,3],[14,48],[15,51],[16,4],[17,5],[20,30],[22,27],[27,22],[29,30],[30,3],[32,12],[36,41],[38,40],[39,47],[41,46],[42,37],[44,48],[47,72],[48,53],[49,55],[50,54],[51,58],[52,54],[53,48],[54,52],[56,53],[58,61],[63,80],[64,80],[65,70],[66,110],[70,82],[71,132],[72,131],[75,78],[80,64],[81,85],[82,70],[83,85],[85,53],[88,113],[89,114],[93,117],[97,124],[99,114],[102,105],[103,105],[106,110],[110,106],[112,113],[114,89],[117,120],[121,124],[124,97],[129,70],[132,135],[134,135],[135,134],[137,139],[139,137],[141,3],[145,148],[148,156],[149,157],[150,142],[153,145],[156,148],[157,149],[158,146],[161,137]];
 function other(q){const pair=pairs.find(([a])=>a===q)||pairs.find(([,b])=>b===q);return pair?pair.find(x=>x!==q):q<30?q<18?5:27:q<63?q<48?48:3:q<88?q<80?80:64:q<137?q<112?124:97:q<156?156:137}
 const quotes=['用说话或近似说话的声音“念”出来','为了刻画人物，在唱腔上选择了“念唱”音乐技法','把谱上所标记的节拍、音值、近似音高及音量变化等，用说话或近似说话的声音“念”出来','强调是对角色性格的演绎','用“念”或“说”的方式念出与该音高差不多的音'];
 let reading=false;
 const quote=btn('论文原句',()=>{if(!cur)return;reading=!reading;press(quote,reading);quote.textContent=reading?'回到导听':'论文原句';promptLine()});
 const duet=btn('听另一处',()=>{if(!cur)return;const q=other(cur.loc[idx]);reset();show(recs.find(t=>t.loc.includes(q)).id,q,true)},'f-twin');
 const layer=btn('只看人声',()=>{const live=stage.classList.toggle('b-layer');press(layer,live);layer.textContent=live?'看全谱':'只看人声';requestAnimationFrame(focus)},'f-twin');
 side.append(el('div','f-key',el('span','f-buttons',duet,layer),el('span','f-guide',el('i','f-dot f-words'),' 说／念　',el('i','f-dot f-mix'),' 带唱　',el('i','f-dot'),' 唱　',el('i','f-dot f-orch'),' 其余'),meter));
 const tracks=recs.map(t=>{
  const track=el('span','f-track'),needle=el('i','f-needle'),len=t.cues.at(-1);
  const seg=(x,y,c)=>{const a=el('i',c);a.style.left=x/len*100+'%';a.style.width=(y-x)/len*100+'%';track.append(a)};
  const span=(a,b,c)=>seg(t.cues[a-t.loc[0]],t.cues[b-t.loc[0]],c);
  for(const q of t.loc){const who=caps[q-1][0];span(q,q+1,/[说念]$/.test(who)?'f-words':who.endsWith('半')?'f-mix':who.endsWith('唱')?'f-call':'f-orch')}
  for(const q of t.loc){const i=t.loc.indexOf(q);if(i)seg(t.cues[i],t.cues[i]+.13,'f-mark')}
  track.style.width=len/123.04*100+'%';
  track.append(needle);
  const b=btn('',e=>{if(!cur)return;const r=track.getBoundingClientRect(),x=e.clientX-r.left;
   const tm=e.detail&&x>=0&&x<r.width?Math.min(len-.3,x/r.width*len):0;
   reset();show(t.id,t.loc[Math.max(0,t.cues.findLastIndex(n=>n<=tm))],true);if(tm)audio.currentTime=tm
  },'f-row');
  b.append(el('span','f-op',t.name),el('span','f-base',track),el('span','f-len',len.toFixed(1)+' 秒'));side.append(b);
  b.title='点时间线跳听 · '+t.cast;return {b,needle}
 });
 function clock(t){const len=cur.cues.at(-1);tracks[cur.id-1].needle.style.left=Math.min(100,t/len*100)+'%';meter.textContent=t.toFixed(1)+' / '+len.toFixed(1)+' 秒'}
 const ask=el('div','t-ask');
 function promptLine(){ask.textContent=reading&&cur?'傅薪颖 · 第'+(cur.ref+88)+'页　「'+quotes[cur.id-1]+'」':lists[+menu.value][2]}
 menu.addEventListener('change',()=>{reading=false;press(quote,false);quote.textContent='论文原句';promptLine()});side.prepend(ask);
 grid.append(pane,side);stage.append(heading,grid);
 function halt(){epoch++;cancelAnimationFrame(frame);audio.pause()}
 function close(){serial++;halt();dlg.close()}
 function reset(){mode='';seq=[];repeat=false;for(const b of [bar,clip,again])press(b,false);msg.textContent=hint}
 function range(){
  const q=cur.loc[idx],s=passages.findLastIndex(([n])=>n<=q);
  const start=cur.loc.indexOf(passages[s][0]),end=cur.loc.findIndex(n=>n>q&&passages.some(([x])=>x===n));
  return [start,end<0?cur.loc.length:end]
 }
 let bounds;
 function loop(k){if(!cur)return;const on=mode!==k;reset();if(on){mode=k;bounds=k==='bar'?[idx,idx+1]:range();press(k==='bar'?bar:clip,true);seek(bounds[0])}}
 function chain(){if(!cur)return;const r=repeat;reset();repeat=r;press(again,r);const items=lists[+menu.value][1];seq=typeof items==='function'?items():items;step(0)}
 function step(i){
  part=i;const [id,q]=seq[i];show(id,q,true);
  msg.textContent=lists[+menu.value][0]+'　'+(i+1)+' / '+seq.length+'　·　'+cur.name
 }
 function focus(){requestAnimationFrame(()=>{
  if(!dlg.open||!cur)return;const rr=map.get(cur.loc[idx]),r=rr.hit.getBoundingClientRect(),s=pane.getBoundingClientRect();
  if(r.left<s.left-1||r.right>s.right+1)pane.scrollLeft+=(r.left+r.right-s.left-s.right)/2;
  if(r.top<s.top-1||r.bottom>s.bottom+1)pane.scrollTop+=(r.top+r.bottom-s.top-s.bottom)/2
 })}
 const map=new Map();
 function mark(j){
  promptLine();idx=j;const q=cur.loc[j],r=map.get(q),im=r.im,parts=caps[q-1];
  if(pane.firstElementChild!==r.box){pane.replaceChildren(r.box);pane.scrollTop=pane.scrollLeft=0}
  pos.textContent=(j+1)+' / '+cur.loc.length+' · '+titles[q-1];page.textContent=im.pg;
  const g=passages.findLastIndex(([n])=>n<=q);
  jumps.forEach((b,k)=>{press(b,k===g);b.hidden=!cur.loc.includes(passages[k][0])});
  tracks.forEach(({b},i)=>press(b,i===cur.id-1));
  r.box.querySelectorAll('.b-hit').forEach(b=>press(b,+b.dataset.q===q));
  sub.textContent=parts[1];
  note.textContent=parts[0].replace('·半','·带唱')+'　／　'+passages[g][1];
  const alt=other(q);duet.textContent='听「'+titles[alt-1]+'」';duet.title='跳至对照处 · '+caps[alt-1][0]+' · '+titles[alt-1];
  if(!seq.length)msg.textContent='原刊第 90 页 · 第三幕延伸选听　／　'+cur.cast;
  clock(cur.cues[j]);focus()
 }
 function seek(j,play=true){
  mark(j);audio.currentTime=cur.cues[j];audio.playbackRate=rate;const n=epoch;
  if(play)audio.play().catch(e=>{if(n===epoch&&e.name!=='AbortError')msg.textContent='请点播放按钮继续。'})
 }
 function go(q){if(!cur)return;const j=cur.loc.indexOf(q);if(j<0)return;if(mode||seq.length)reset();seek(j)}
 function jump(d){if(cur)go(cur.loc[Math.min(cur.loc.length-1,Math.max(idx+d,0))])}
 function tick(){
  cancelAnimationFrame(frame);if(!dlg.open||!cur)return;
  const t=audio.currentTime,c=cur.cues,stop=seq.length?cur.loc.findIndex(q=>q>=seq[part][2]):-1,end=mode?bounds[1]:stop<0?c.length-1:stop;
  if(!audio.seeking&&audio.readyState>=1){
   clock(t);
   if((!audio.paused||audio.ended)&&(audio.ended||t>=c[end])){
    if(mode){seek(bounds[0]);return}
    if(seq.length&&(part+1<seq.length||repeat)){step((part+1)%seq.length);return}
    audio.pause();if(seq.length){seq=[];audio.currentTime=c[end]-.05;msg.textContent='对听结束。点谱面可从这一句接着听。'}return
   }
   const j=c.findLastIndex(v=>v<=t+.002);if(j>=0&&j<cur.loc.length&&j!==idx)mark(j)
  }
  if(!audio.paused)frame=requestAnimationFrame(tick)
 }
 audio.onplay=audio.onended=audio.onseeked=audio.ontimeupdate=tick;
 function show(id,q,play){
  if(!seq.length&&cur&&cur.id!==id)menu.value=id-1;
  halt();cur=recs[id-1];sel.value=id;
  audio.setAttribute('aria-label',cur.name);if(audio.getAttribute('src')!==cur.src)audio.src=cur.src;
  audio.defaultPlaybackRate=audio.playbackRate=rate;
  seek(Math.max(0,cur.loc.indexOf(q)),play)
 }
 async function prepare(){
  const res=await fetch(new URL('./voice.bin?v=1',import.meta.url),{signal:request.signal});if(!res.ok)throw Error();
  const data=await unlock(new Uint8Array(await res.arrayBuffer()));if(dead)return;
  const view=new DataView(data);let off=0;
  function url(type){const len=view.getUint32(off,true);off+=4;const u=URL.createObjectURL(new Blob([data.slice(off,off+len)],{type}));urls.push(u);off+=len;return u}
  for(const im of images){
   const image=h('img',{src:url('image/webp'),alt:im.pg,draggable:false});
   const box=el('div','b-score',image);box.style.setProperty('--voice-ratio',im.w/im.h*100/(im.mask||100));box.style.aspectRatio=im.w+'/'+im.h;box.style.setProperty('--ar',im.w/im.h);
   for(let i=0;i<im.x.length-1;i++){
    const q=im.k+i+1,title='谱段 '+q+' · '+titles[q-1];
    const hit=h('button',{type:'button',class:'b-hit',title,'aria-label':title,'data-q':q,onclick:()=>go(q),style:'left:'+im.x[i]+'%;width:'+(im.x[i+1]-im.x[i])+'%;top:0;height:100%'});
    map.set(q,{box,im,hit});box.append(hit)
   }
  }
  for(const t of recs)t.src=url('audio/mpeg');
  if(off!==data.byteLength)throw Error()
 }
 async function open(id,play,start=1){
  const n=++serial;if(!dlg.open)dlg.showModal();if(!ready)msg.textContent='正在读取五个片段与谱面…';
  try{await(ready??=prepare());if(!dead&&dlg.open&&n===serial){reset();reading=false;quote.textContent='论文原句';press(quote,false);menu.value=id-1;show(id,start,play)}}
  catch{ready=null;msg.replaceChildren(btn('重新载入',()=>open(id,play,start)))}
 }
 dlg.append(el('div','b-top',el('strong','b-title','《沃采克》里的念与唱'),el('span','b-by','傅薪颖《“灵魂”深处听惊雷》'),el('div','b-tools',quote,zoom,btn('关闭 ×',close))),
 el('div','b-line v-rail',sel,btn('‹',()=>jump(-1)),pos,btn('›',()=>jump(1))),el('div','v-keys',...jumps),stage,
 el('div','b-foot',el('div','b-subline',caption,sub),el('div','b-panel',el('div','b-line',menu,btn('开始对听',chain,'b-primary'),again),audio,el('div','b-line',btn('从头听',()=>{if(cur){reset();show(cur.id,cur.loc[0],true)}}),bar,clip,speed)),msg));
 if(!dlg.room)dlg.room={cues:()=>cur?cur.cues:[],marks:()=>cur?passages.filter(([n])=>cur.loc.includes(n)).map(([n,v])=>({t:cur.cues[cur.loc.indexOf(n)],label:v})):[]};
 document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
 dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('audio,select')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}};
 const paras=Array.from(article.querySelectorAll('p[data-page]'));
 const links=[['用说话或近似说话','玛丽怎样从念转到唱',1,3],['这种类似','池边两次「你怎么发抖」',3,64]].map(([key,name,id,q])=>{
  const link=btn('▶ '+name,e=>{e.stopPropagation();open(id,true,q)},'bells408-entry voice435-in');
  const para=paras.find(p=>+p.dataset.page===2&&p.textContent.replace(/\s/g,'').includes(key))||paras.find(p=>+p.dataset.page===2);para?.after(link);link.dataset.key=key;return link
 });
 const tool=btn('▶ 念与唱',()=>open(1,false,3),'v-open');node.querySelector('.mp-bar-actions')?.append(tool);
 if(Number.isInteger(at)&&recs[at-1])open(at,false,cue||1)
 return ()=>{dead=true;request.abort();close();dlg.remove();tool.remove();links.forEach(x=>x.remove());urls.forEach(u=>URL.revokeObjectURL(u))}
}
