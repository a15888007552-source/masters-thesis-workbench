const [recs,images,caps,titles]=[[{"name":"刻画人物","desc":"蝴蝶夫人 · 母子告别","ref":5,"id":1,"cast":"1939 · Toti Dal Monte / O. De Fabritiis","loc":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37],"cues":[0.0,1.61,2.19,5.19,6.39,8.94,11.05,12.76,14.35,16.69,17.1,18.49,21.86,23.13,27.47,29.55,31.51,32.88,34.71,36.97,39.59,41.35,43.2,45.98,49.57,54.09,61.25,67.1,73.21,76.11,79.36,88.4,94.11,103.6,105.67,111.96,114.76,119.69]},{"name":"支持动作","desc":"费加罗的婚礼 · 衣帽间","ref":7,"id":2,"cast":"Fritz Busch / 格林德伯恩音乐节乐团 · 两处节选","loc":[38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59],"cues":[0.0,1.29,2.5,3.69,4.88,6.06,7.24,8.39,9.52,10.65,11.79,12.94,14.06,15.19,16.34,19.24,22.16,24.91,27.94,30.76,33.62,36.02,38.78]},{"name":"转换时空","desc":"沃采克 · 第三幕间奏曲","ref":9,"id":3,"cast":"1951 · Dimitri Mitropoulos / 纽约爱乐","loc":[60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111],"cues":[0.0,4.66,9.51,13.39,17.19,21.13,25.18,29.48,33.62,36.92,40.29,44.53,48.25,52.02,56.35,66.04,70.14,74.03,77.95,81.75,85.13,88.12,91.09,93.89,97.22,101.02,104.54,106.75,109.24,111.33,113.37,115.67,118.16,122.47,126.52,130.66,133.35,135.25,137.15,139.17,142.05,144.84,148.12,151.85,156.67,165.44,169.66,173.63,177.33,183.62,188.75,195.13,206.12]},{"name":"渲染气氛","desc":"托斯卡 · 罗马的黎明","ref":10,"id":4,"cast":"1938 · O. De Fabritiis / 罗马歌剧院","loc":[112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139],"cues":[0.0,2.32,3.89,5.87,7.28,9.62,12.18,14.44,16.33,18.57,20.98,27.55,36.1,39.16,42.29,45.39,48.47,51.46,54.41,57.43,61.14,64.75,68.33,71.92,75.8,79.36,82.82,86.55,92.37]},{"name":"塑造结构","desc":"沃采克 · 玛丽读经","ref":13,"id":5,"cast":"1951 · Eileen Farrell / D. Mitropoulos · 八处节选","loc":[140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168],"cues":[0.0,4.63,9.21,13.22,17.74,22.32,26.84,32.42,37.42,42.39,43.72,45.15,46.57,48.18,49.75,51.9,54.3,57.94,62.53,65.95,70.1,75.52,80.12,86.08,87.96,89.88,91.75,94.45,96.04,99.73]}],[{"pg":"声乐谱 357 页","mask":49.8,"k":0,"w":747,"h":639,"x":[0,52.61,100]},{"pg":"声乐谱 357 页","mask":46.7,"k":2,"w":1533,"h":540,"x":[0,35.225,55.382,84.736,100]},{"pg":"声乐谱 358 页","mask":42.6,"k":6,"w":1524,"h":612,"x":[0,30.118,46.457,66.929,82.874,100]},{"pg":"声乐谱 358 页","mask":41.0,"k":11,"w":1524,"h":549,"x":[0,39.764,59.055,81.693,100]},{"pg":"声乐谱 358 页","mask":31.4,"k":15,"w":1521,"h":573,"x":[0,38.856,69.625,100]},{"pg":"声乐谱 358 页","mask":38.9,"k":18,"w":1521,"h":570,"x":[0,42.012,75.542,100]},{"pg":"声乐谱 359 页","mask":43.0,"k":21,"w":1518,"h":663,"x":[0,39.921,57.905,100]},{"pg":"声乐谱 359 页","mask":38.9,"k":24,"w":1518,"h":771,"x":[0,53.162,100]},{"pg":"声乐谱 359 页","mask":41.5,"k":26,"w":1527,"h":738,"x":[0,52.849,100]},{"pg":"声乐谱 360 页","mask":38.5,"k":28,"w":1506,"h":639,"x":[0,54.98,100]},{"pg":"声乐谱 360 页","mask":35.5,"k":30,"w":1503,"h":786,"x":[0,58.283,100]},{"pg":"声乐谱 360 页","mask":35.9,"k":32,"w":1506,"h":744,"x":[0,56.972,76.096,100]},{"pg":"声乐谱 361 页","mask":38.2,"k":35,"w":1488,"h":660,"x":[0,41.331,100]},{"pg":"何弦 · 第103页例2","mask":36,"k":37,"w":775,"h":267,"x":[0,31.226,55.226,76.774,100]},{"pg":"何弦 · 第103页例2","mask":36,"k":41,"w":775,"h":238,"x":[0,41.419,70.968,100]},{"pg":"何弦 · 第103页例2","mask":36,"k":44,"w":775,"h":261,"x":[0,35.097,52.774,77.548,100]},{"pg":"何弦 · 第103页例2","mask":36,"k":48,"w":775,"h":254,"x":[0,39.613,72.774,100]},{"pg":"何弦 · 第107页例5","mask":36,"k":51,"w":775,"h":222,"x":[0,33.161,54.71,77.032,100]},{"pg":"何弦 · 第107页例5","mask":36,"k":55,"w":775,"h":225,"x":[0,31.355,53.677,76.387,100]},{"pg":"声乐谱 224 页","mask":0,"k":59,"w":2399,"h":739,"x":[0,30.972,52.227,75.911,100]},{"pg":"声乐谱 224 页","mask":0,"k":63,"w":2437,"h":1112,"x":[0,29.88,55.777,77.092,100]},{"pg":"声乐谱 224 页","mask":0,"k":67,"w":2433,"h":1219,"x":[0,30.739,51.297,75.25,100]},{"pg":"声乐谱 225 页","mask":0,"k":71,"w":2437,"h":1068,"x":[0,35.259,56.972,100]},{"pg":"声乐谱 225 页","mask":0,"k":74,"w":2442,"h":1166,"x":[0,43.539,71.769,100]},{"pg":"声乐谱 225 页","mask":0,"k":77,"w":2447,"h":1001,"x":[0,32.341,56.746,76.786,100]},{"pg":"声乐谱 226 页","mask":0,"k":81,"w":2403,"h":952,"x":[0,34.343,68.485,100]},{"pg":"声乐谱 226 页","mask":0,"k":84,"w":2408,"h":1132,"x":[0,50.605,74.597,100]},{"pg":"声乐谱 226 页","mask":0,"k":87,"w":2408,"h":1079,"x":[0,32.46,61.694,100]},{"pg":"声乐谱 227 页","mask":0,"k":90,"w":2437,"h":1079,"x":[0,39.044,67.928,100]},{"pg":"声乐谱 227 页","mask":0,"k":93,"w":2442,"h":1064,"x":[0,29.423,49.901,72.962,100]},{"pg":"声乐谱 227 页","mask":0,"k":97,"w":2437,"h":1219,"x":[0,28.486,52.59,78.088,100]},{"pg":"声乐谱 228 页","mask":0,"k":101,"w":2451,"h":1185,"x":[0,27.327,52.475,74.653,100]},{"pg":"声乐谱 228 页","mask":0,"k":105,"w":2447,"h":996,"x":[0,37.103,61.706,100]},{"pg":"声乐谱 228 页","mask":0,"k":108,"w":2462,"h":1064,"x":[0,37.87,55.03,100]},{"pg":"声乐谱 256 页","mask":41.4,"k":111,"w":1500,"h":798,"x":[0,33.0,47.2,74.6,100]},{"pg":"声乐谱 256 页","mask":34.0,"k":115,"w":1500,"h":741,"x":[0,40.2,60.8,80.4,100]},{"pg":"声乐谱 256 页","mask":0.0,"k":119,"w":1500,"h":591,"x":[0,38.0,59.0,79.4,100]},{"pg":"声乐谱 257 页","mask":47.1,"k":123,"w":1470,"h":771,"x":[0,26.735,38.98,52.653,66.939,82.245,100]},{"pg":"声乐谱 257 页","mask":42.4,"k":129,"w":1470,"h":708,"x":[0,28.367,46.939,64.286,80.408,100]},{"pg":"声乐谱 257 页","mask":32.6,"k":134,"w":1470,"h":690,"x":[0,35.102,52.653,64.898,82.041,100]},{"pg":"声乐谱 181 页","mask":32,"k":139,"w":1292,"h":840,"x":[0,24.06,48.496,100]},{"pg":"声乐谱 182 页","mask":32,"k":142,"w":2370,"h":991,"x":[0,17.213,31.762,60.246,100]},{"pg":"声乐谱 182 页","mask":32,"k":146,"w":2370,"h":1156,"x":[0,39.549,100]},{"pg":"声乐谱 183 页","mask":32,"k":148,"w":2456,"h":1054,"x":[0,23.715,40.514,57.312,100]},{"pg":"声乐谱 183 页","mask":32,"k":152,"w":1496,"h":986,"x":[0,50.974,100]},{"pg":"声乐谱 184 页","mask":32,"k":154,"w":1632,"h":1234,"x":[0,37.202,61.905,100]},{"pg":"声乐谱 184 页","mask":32,"k":157,"w":2393,"h":991,"x":[0,39.148,68.154,100]},{"pg":"声乐谱 185 页","mask":32,"k":160,"w":2389,"h":981,"x":[0,32.52,65.854,100]},{"pg":"声乐谱 185 页","mask":32,"k":163,"w":2389,"h":1049,"x":[0,47.358,100]},{"pg":"声乐谱 186 页","mask":32,"k":165,"w":2384,"h":1389,"x":[0,47.251,70.672,100]}],[["巧巧桑","第 54 号。她叫孩子「我的小神明」。留意下方两行，重音过后，只剩下她的声音。"],["巧巧桑","「Amore」的第一个音节在小节末尾露出来。等她把爱称再说一次。"],["巧巧桑","她重复「我的爱」。下面一片休止，歌声还在自己调整速度。"],["巧巧桑","在「mio」上停住。伴奏只插进来两下，为下一句腾出空隙。"],["巧巧桑","百合和玫瑰。三个一组的音节把歌声推高。"],["巧巧桑","听她怎样把最后两个音放宽。乐队下一次进入会打断这一片寂静。"],["巧巧桑","她把孩子的头贴近自己。听重音落下后，「Non saperlo」几个字才开始。"],["巧巧桑","伴奏在强拍上截住歌声。留心她说完这两个字花了多久。"],["巧巧桑","「Mai」拖开。三连音绕了一圈又落回长音，下面的和弦随之消失。"],["巧巧桑","她又在极少伴奏的地方唱「为了你」。先听上行，再听回落。"],["巧巧桑","一个「te」字分作几个音。下一次重音要等到她换气。"],["巧巧桑","「为了你纯洁的眼睛。」她突然把音拉高，乐队在句首敲下一记和弦。"],["巧巧桑","第二记和弦落下，歌词变慢。下一句她将说出自己的名字。"],["巧巧桑","「巧巧桑去死。」听她在自己的名字上停留，谱上有延长记号。"],["巧巧桑","她把尾音轻轻带下去。下面的休止给这一口气留出了位置。"],["巧巧桑","强和弦重新闯进来。「为了让你……」字一下子密集起来。"],["巧巧桑","三连音过后，听声线怎样下落。低音有另一条向上爬的线。"],["巧巧桑","「到海的那边去。」「海」字要等下一行才唱出来。"],["巧巧桑","听「mare」的第一个音节怎样悬在和弦上。"],["巧巧桑","再次出现三连音，话越说越快，伴奏却留下长长的余响。"],["巧巧桑","声音停在高处。她希望孩子日后不必因母亲的离去而自责。"],["巧巧桑","听她怎样从前一句接着唱下去。下面的和弦一响，接下来的路又留给了独唱。"],["巧巧桑","速度开始放宽，歌声在同一高度上停留。"],["巧巧桑","说到母亲的离去，速度越来越慢。留心乐队何时重新进入。"],["巧巧桑","乐队重新铺开，和弦从低处一层层升起。前一句的最后两个音节落在这上面。"],["巧巧桑","她把孩子比作从天国下来的小神明。听她怎样跟着伴奏向上展开。"],["巧巧桑","听「Paradiso」怎样越唱越轻。下方的和弦还保持着刚才的起伏。"],["巧巧桑","「Guarda ben fiso」仔细看。她要孩子记住自己的脸。句尾突然有了许多字。"],["巧巧桑","她又说了一次「仔细」。几个音贴得很近，伴奏仍一拍一拍向上铺开。"],["巧巧桑","话赶在同一个高度上，等着「印记」这个词把旋律拉长。"],["巧巧桑","她要孩子记住这张脸。听「好好看看」的尾音怎样撑住。"],["巧巧桑","伴奏突然加强。她唱出「亲爱的」，高音升起，乐队也到了最响的地方。"],["巧巧桑","两次「addio」紧挨着。第一声刚落，第二声已经软了下来。"],["巧巧桑","「我的小宝贝。」和弦轻轻停住，左手出现了低低的摇摆。"],["巧巧桑","谱上要求声音微弱。听「去吧」和「玩吧」之间那一下抽泣。"],["巧巧桑","她又挤出一个「gioca」。下面一长两短的音型仍在重复。"],["乐队","孩子被带开了。人声退下后，还能听见达尔·蒙特的抽泣。"],["伯爵","第二幕终场。伯爵以为门后藏着一个男人。听他怎样把「出来」两个字一长一短地唱出来。"],["伯爵","伯爵的节奏又甩向下一个重音。下面的弦乐比上面的字走得快。"],["伯爵","看圈里那个短音。人声咬住一个字，低音也在这里落下。"],["伯爵","他催门后的人快出来。注意这句话的最后一个字还没到。"],["夫人","「快！」最后的重音一过，夫人在小节末抢进来。"],["夫人","她也说「先生」。听这两个音比伯爵刚才的命令柔和多少。"],["夫人","她求他息怒。四个短音的起伏仍在下方持续。"],["夫人","「我的心在发抖。」她接过了伯爵留给她的时间。"],["夫人","同一句再唱，字与字之间的音开始打转。"],["夫人","听颤抖怎样从歌词移到声音里。上方一组短音接着一组。"],["夫人","下面的音爬起来了。夫人还在重复，伯爵随时可能插话。"],["夫人","她第三次把句尾唱下来。听那串短音走了多远。"],["伯爵","换低音谱号。伯爵紧跟着发问，又把节奏扳回去。"],["伯爵","下一选段跳到第126小节。猜猜门打开后，谁会让伯爵说不出话。"],["弦乐","门开了，出来的竟是苏珊娜。原先急促的四拍换成了轻轻的三拍。"],["弦乐","第二小节仍听不见人声。苏珊娜把反应的时间留给伯爵。"],["苏珊娜","看到上面两拍休止了吗？她直到第三拍的末尾才开口。"],["苏珊娜","「先生！」和夫人刚才的「先生」对听。同样的称呼，这次谁占了上风？"],["弦乐","四小节前的弦乐又回来了。跟着它数三拍。"],["苏珊娜","她又等到最后一刻才问。看那个落在休止后面的小音符。"],["苏珊娜","「怎么这样吃惊？」听她的声音怎样从容地绕过强拍。"],["苏珊娜","问句落下，弦乐也停住。现在轮到伯爵解释了。"],["乐队","舞台上的人退场了。杨燕迪把这里听作观众对两人命运的悲悯。先记住低声部的起句。"],["乐队","上面的声音还连着，下面已经换了一步。"],["乐队","听低处这条旋律怎样从和弦里浮出来。"],["乐队","低声部的句尾还没完全落下，另一条线又接过来了。"],["乐队","弦乐接手。原先连成一片的和弦，开始一下一下地分开。"],["乐队","底下的长音换了位置，短音在它上方转弯。"],["乐队","留意低处突然沉下去的那一步。"],["乐队","把耳朵移到高处。独奏小提琴从长音上方探出来。"],["乐队","这句重新起头，谱上标了半数小提琴加入。"],["乐队","现在是全体小提琴。同一条线，听起来有多厚？"],["乐队","听长音下面那句短短的回答，先是双簧管，再加进长笛。"],["乐队","上面向下走，底下却有一串音向上迎来。"],["乐队","两层旋律越靠越近，留意哪一层先停。"],["乐队","高音被拉长，下面仍有短句在移动。"],["乐队","听最后的上行和停顿。让声音退干净，再找下一句的弱起。"],["乐队","长停顿过去，木管和小号在很轻的力度上重新起句。"],["乐队","高处的音挤得更紧，低处的声音也渐渐抬高。"],["乐队","上下两层轮流上行，力度涨了起来。"],["乐队","高处的重音过后，留心下面还有一条线继续走。"],["乐队","安德列斯的动机。前面的强音一退，听像从远处传来的那一小句。"],["乐队","上面的旋律又向上探了一步。谱上写着 klagend，哀诉般地。"],["乐队","长音没有收住，下面的旋律已经轻轻退开。"],["乐队","先听低处连起来的几个音，接下来速度会越走越快。"],["乐队","低声部在加速。上面隔一阵才响一下。"],["乐队","注意短音越来越密，强音渐渐挤到前面。"],["乐队","小号突然用力吹出几个短音。下一小节就要换速度。"],["乐队","医生的动机。低处一击之后，听短音急促地跳动。"],["乐队","上尉的动机紧接着闯进来。高处有一个突出的长音。"],["乐队","听高处这一串灵活的短音，重音落在不同的位置。"],["乐队","上面的声音拖长了，下面却在继续赶路。"],["乐队","帕萨卡里亚动机。试着跟着下方的线条走，听它怎样穿过强音。"],["乐队","短音越聚越密。到这一小节的末尾，速度开始放慢。"],["乐队","“引诱”动机。上面拉出一条长线，底下的和弦一层层展开。"],["乐队","长音换了位置，下方那一波波向上的音还在继续。"],["乐队","听低音每次落下以后，怎样重新攀上来。"],["乐队","长号把一小句推到前面。上方的和弦还在延续。"],["乐队","短音又一次加快，听上方连着翻动的几个音。"],["乐队","鼓手长的动机。听圆号与大管的重音怎样顶着上面的快音前进。"],["乐队","几个短促的重音一下一下逼近，接着速度突然放宽。"],["乐队","留意长号。谱上要求它盖过所有声部，沃采克的动机走到了最前面。"],["乐队","上方的和弦悬着不动，低处又送来一声回答。"],["乐队","几下强奏彼此隔开。听空隙里还有哪些声音。"],["乐队","速度放宽。低处一次次重击，旋律在更高的音区延伸。"],["乐队","听长音下面的低音，每次进来都像在催促上面的声音。"],["乐队","听打击乐从很轻涨到极强。等这阵轰响过去，再辨认开头的主题。"],["乐队","开头的主题回来了。这一次旋律升到高处。与第320小节对听，听同情怎样变成强烈的呼声。"],["乐队","一句话被重击隔开，低音过后，高音马上接上。"],["乐队","旋律再次起头。听它向下移动时，音色怎样变薄。"],["乐队","一串重音渐渐消退，最后只剩一条细线。"],["乐队","和弦向终止靠拢。高处还有一小句弦乐轻轻上行。"],["乐队","那句弦乐停在长音上，低处的声音逐渐消失。"],["乐队","幕启。听竖琴和钢片琴向上掠过，下一场就要开始了。"],["乐队","先找高处轻轻晃动的小铃。谱上注明，羊群的铃声正在远去。"],["牧童","「你轻视我……」从远处传来一行歌声。听它怎样把三连音唱得很松。"],["牧童","歌声落在长音上，下面仍有短促的和弦。牧童跟羊群在同一个远景里。"],["牧童","最后几个音节拉开。休止出现时，底下的低音还在走。"],["牧童","「金色的灯啊。」一连串三连音后，尾音落了下来。"],["牧童","谱上写 perdendosi，逐渐消失。歌声在最后一个字上越来越细。"],["牧童","先别看下一行。听人声什么时候融进身后的和弦。"],["乐队","牧童收声。舞台上开始透出黎明前的灰光，低音还在原地反复。"],["乐队","三连音仍像刚才的歌。人走远了，乐队还留着他的节奏。"],["乐队","和弦落向低处，内声部一层一层浮出来。"],["乐队","谱上写「像回声一样」。与上一行牧童唱的「金灯」对听。"],["乐队","最后一个和弦减慢、变轻。等远处那一下金属声，留意它与羊铃的音色。"],["钟声","第 4 号。上面两行专写远近不同的钟。第一口钟标着 lontanissimo，极远。"],["钟声","下面的和弦从前一小节连过来。只听上面的钟，声音还剩多长？"],["钟声","同一高度又响起。下面只有一个声部挪了一小步。"],["钟声","长和弦里渐渐有了能哼出来的线条，钟还在原来的地方。"],["钟声","看最上面那一行，另一口钟在空拍之后加入，谱上注明距离近了些。"],["钟声","两种敲法交错。试着只数高处的短音，下面的长音仍在持续。"],["钟声","上面的钟延续原来的节奏，下面的低音换了位置。两层声音各自往前走。"],["钟声","看 vicino，近处。两个不同高度的音靠得很紧，下方的低音也向下走。"],["钟声","最上面一行出现空隙，另一种钟声正从空隙里穿出来。"],["钟声","下面的颤音和上面几下敲击同时响。试着把两者分开。"],["钟声","近处的声音开始退后。听下面的小旋律怎样向低处落下。"],["钟声","上方只留一击。下面的音一步步往上爬，听觉重心回到乐队。"],["钟声","谱上又写了 lontano，远处。一口低钟拉出长音。"],["钟声","等一下再数下一击。上面两行之间空出来的位置，让人听见低音的余振。"],["钟声","乐队右手的短句停住。听下面还留下几层声音。"],["钟声","低音渐强，后面狱卒将提着灯上场。闭眼回听这段，钟声怎样替舞台划出了远近？"],["乐队","主题。先听若隐若现的起音。玛丽还没有开口。"],["乐队","独奏中提琴接进来，音区抬高了。"],["玛丽","玛丽开始读经。注意她怎样把字念在安静的弦声上。"],["乐队","变奏1。还是先听两小节。原来的起音，这次移到了高处。"],["乐队","听小提琴独奏向下走，给念词让出位置。"],["玛丽","她再次读出一段经文。留意语速和伴奏的疏密。"],["玛丽","读到法利赛人带来一个女人，念词越来越紧。"],["玛丽","变奏2。读到“以后不要再犯罪”，她的语气忽然急了。"],["玛丽","“主啊，上帝！”从念词跃向高音。这次变奏只有两小节。"],["乐队","变奏3。音乐转成三八拍。注意木管一闪而过的高音。"],["乐队","短小的音型又来一次，下面另有一条线。"],["玛丽","孩子靠向玛丽。听她是在这一小节的末尾才开口的。"],["玛丽","她说起孩子，音节越挤越紧。"],["玛丽","“刺痛了我的心。”这几个字几乎是喊出来的。"],["玛丽","“走开！”听短促的一声怎样切断前半句。"],["玛丽","变奏4。“不，来！”玛丽刚把孩子推开，声音就软了下来。"],["玛丽","再听一次“过来”，最后一个字拉长。"],["玛丽","“到我身边来。”声线落下来，接着她要讲故事了。"],["玛丽","变奏5。“从前有个……”她放低声音，像在哄孩子。"],["玛丽","“穷孩子”几个字贴着伴奏轻轻念出。"],["玛丽","“没有父亲，也没有母亲。”听低声部怎样在句底移动。"],["玛丽","变奏6。故事继续。她把“世上再没有人”说得很慢。"],["玛丽","话没有说完。听停顿前，她的声音怎样拖住。"],["乐队","乐队突然变响，玛丽从故事里抽身，想到了弗兰茨。"],["玛丽","“弗兰茨没来。”听名字落在高处，后面的字迅速滑落。"],["玛丽","“昨天没来，今天也没来。”她接连否定了两次。"],["玛丽","变奏7。她急着翻圣经，问书里怎样写抹大拉的玛利亚。"],["玛丽","人声渐慢，下面的音型仍在翻动。"],["玛丽","听句末的停顿。下一次开口，玛丽将唱出赋格主题。"]],["小神明","我的爱","再叫一次","我的","花朵","玫瑰","别让他知道","知道","永远","为你","你","清澈的眼睛","眼睛","蝴蝶","名字的尾音","为了让你","远行","到那边去","海","无须","揪心","长大以后","成年","母亲","第55号","从天而降","天国","看清楚","妈妈的脸","留下","印记","告别","再见","小宝贝","去玩吧","玩吧","余音","下令","出来","重音","威胁","插话","先生","怒火","心颤","再说","回转","加紧","第三次","接话","逼问","开门","等待","弱起","先生","再等","问话","惊讶","问完","新主题","延续","低声部","回应","弦乐","转折","下沉","独奏","接力","合流","双簧管","反向","交织","延留","停顿","弱奏","收紧","上行","高点","安德列斯","哀诉","退去","催促","加速","木管","小号","医生","上尉","急行","拉长","帕萨卡里亚","放慢","引诱","分解","起伏","长号","催紧","鼓手长","重音","沃采克","应答","强奏","放宽","叠加","高潮","归来","重击","回落","渐弱","终止","余响","换景","羊铃","牧童","歌声","拖长","金灯","渐远","尾音","微光","回声","低处","远处回应","慢下来","极远","余响","再敲","弦乐","稍近","交错","换和弦","近钟","穿插","颤音","退后","上行","远钟","长鸣","静下来","街景","低弦","中提琴","读经","高音","下行","念白","续读","读完","呼喊","换拍","重复","孩子","开口","刺痛","走开","回来","招手","低声","从前","孩子","父母","讲述","放慢","打断","弗兰茨","缺席","追问","翻找","收住"]];
export function mount({offline=false,article,h,at,cue,unlock,node}){
 const el=(tag,c,...kids)=>h(tag,{class:c},...kids),btn=(v,f,c='')=>h('button',{class:c,type:'button',onclick:f},v),press=(b,x)=>b.setAttribute('aria-pressed',String(x));
 const dlg=h('dialog',{class:'bells408 drama26','aria-label':'杨燕迪《论歌剧音乐的戏剧功能》'});
 const urls=[],request=new AbortController(),audio=h('audio',{controls:true,preload:'auto'});
 let cur,idx=0,mode='',rate=1,frame,seq=[],part=0,ready,dead=false,wide=false,cc=true,repeat=false,epoch=0,serial=0;
 const stage=el('div','b-stage'),sub=el('span','b-subtext'),pos=el('strong','b-pos'),msg=el('div','b-status');
 const passages=[[1,'爱称'],[7,'永远'],[12,'眼睛'],[16,'远行'],[25,'天国'],[28,'记住脸'],[32,'告别'],[35,'去玩吧'],[38,'下令'],[42,'求情'],[45,'心颤'],[50,'打断'],[52,'开门'],[54,'先生'],[56,'发问'],[60,'起句'],[67,'独奏'],[75,'弱起'],[79,'安德列斯'],[85,'催促'],[92,'长线'],[99,'沃采克'],[105,'归来'],[112,'羊铃'],[113,'牧童'],[116,'消失'],[120,'回声'],[124,'极远'],[128,'稍近'],[131,'近钟'],[136,'远钟'],[140,'主题'],[143,'变奏一'],[147,'变奏二'],[149,'变奏三'],[155,'变奏四'],[158,'变奏五'],[161,'变奏六'],[166,'变奏七']];
 const jumps=passages.map(([q,v])=>btn(v,()=>{if(!cur)return;reset();go(q)},'v-jump'));
 const sel=h('select',{'aria-label':'选择片段',onchange:()=>{if(!cur)return;const play=!audio.paused;reset();const t=recs[+sel.value-1];show(t.id,t.loc[0],play)}},recs.map(t=>h('option',{value:t.id},t.name+' · '+t.desc)));
 const speed=h('select',{'aria-label':'播放速度',onchange:()=>{rate=+speed.value;audio.playbackRate=rate}},[.5,.65,.75,1,1.25,1.5].map(n=>h('option',{value:n,selected:n===1},n+'×')));
 const lists=[
 ['人物 · 告别与叮嘱',[[1,31,34],[1,34,38]],'听她把「再见」唱到高处，再听她怎样嘱咐孩子去玩。'],
 ['动作 · 门里门外',[[2,38,43],[2,52,56]],'隔门的命令一出就响。门打开后，苏珊娜让伯爵等了几拍？'],
 ['时空 · 退场后的主题',[[3,60,64],[3,105,109]],'同一条旋律，开头与重现时分别在什么音区？此刻是谁在哀悼？'],
 ['气氛 · 远钟与近钟',[[4,124,128],[4,130,134],[4,136,140]],'先听最远的一口钟，再听近处的交错敲击，最后听远钟怎样留下来。'],
 ['结构 · 主题怎样变奏',[[5,140,143],[5,143,147],[5,147,149]],'玛丽读经。前两次先有器乐引入，第三次呼喊怎样挤短了整个段落？'],
 ['人物 · 说出自己的名字',[[1,1,7],[1,12,16],[1,32,36]],'叫孩子，说出自己的名字，再向孩子告别。哪一次伴奏停得最久？'],
 ['动作 · 两声「先生」',[[2,42,45],[2,52,56]],'夫人和苏珊娜都叫伯爵「先生」。听她们怎样选在不同的拍子开口。'],
 ['时空 · 三次聚集',[[3,67,70],[3,85,89],[3,99,106]],'从独奏到合奏，听越来越多的声音怎样把回忆推向高潮。'],
 ['气氛 · 羊铃、歌声与钟',[[4,112,120],[4,120,124],[4,124,130]],'先追踪牧童的最后一口气，再辨认弦乐的回声和第一下晨钟。'],
 ['结构 · 母亲赶走孩子又叫回',[[5,149,155],[5,155,158],[5,158,161]],'一句「走开」，一句「过来」。换了变奏，玛丽对孩子的语气也变了。'],
 ['两位母亲 · 把孩子支开',[[1,32,38],[5,151,158]],'巧巧桑让孩子去玩，玛丽刚赶他走又叫他回来。哪一句更像说话？'],
 ['两处无词音乐 · 远景与哀悼',[[4,124,132],[3,60,67]],'没有一句台词。罗马清晨让人辨认远近，湖边的间奏让人回想刚才发生的事。'],
 ['五种功能 · 各听一处',[[1,32,38],[2,52,56],[3,105,109],[4,128,134],[5,147,155]],'依次听母子告别、开门、间奏主题重现、晨钟与玛丽的呼喊。'],
 ['五段连听',[[1,1,38],[2,38,60],[3,60,112],[4,112,140],[5,140,169]],'《费加罗的婚礼》取门开前后两处，读经选主题与七次变奏的片段。']
 ];
 const menu=h('select',{'aria-label':'选择对听段落',onchange:()=>{if(seq.length){halt();reset()}}},lists.map(([v],i)=>h('option',{value:i},v)));
 const zoom=btn('放大谱面',()=>{wide=!wide;press(zoom,wide);zoom.textContent=wide?'还原谱面':'放大谱面';stage.classList.toggle('b-wide',wide);if(cur)focus()});
 const caption=btn('解说字幕',()=>{cc=!cc;sub.hidden=!cc;press(caption,cc)},'b-cc');press(caption,true);
 const bar=btn('循环此处',()=>loop('bar')),clip=btn('循环本段',()=>loop('clip')),again=btn('循环对听',()=>{repeat=!repeat;press(again,repeat);if(repeat&&!seq.length)chain()});
 const page=el('small','q-page'),note=el('span','q-note'),heading=el('div','q-heading',page,note);
 const grid=el('div','q-grid'),pane=el('div','q-pane'),side=el('div','q-side');
 const hint='杨燕迪《论歌剧音乐的戏剧功能》';
 const meter=el('span','f-time');
 const pairs=[[1,14],[5,12],[7,25],[12,28],[16,32],[26,35],[28,31],[32,35],[33,36],[35,32],[38,52],[42,54],[43,55],[45,57],[50,58],[60,105],[61,106],[62,107],[63,108],[67,69],[75,104],[79,99],[85,95],[86,87],[92,97],[99,105],[104,60],[112,124],[113,120],[116,122],[119,136],[124,131],[125,137],[128,136],[130,134],[131,124],[140,143],[141,144],[142,145],[145,147],[148,153],[149,155],[151,158],[154,155],[155,154],[158,161],[164,166]];
 function other(q){const pair=pairs.find(([a])=>a===q)||pairs.find(([,b])=>b===q);return pair?pair.find(x=>x!==q):q<38?q<32?35:14:q<60?q<52?52:38:q<112?q<105?105:60:q<140?q<124?124:113:q<149?149:140}
 const quotes=['女主角从一个未经世故的“小玩偶”到极富内在张力的悲剧性人物的巨大跨越','最重要的戏剧动作都是在重唱分曲和大型终场中发生','这首无词的器乐曲代表着作曲家和观众针对沃采克和他的爱人玛丽不幸悲剧的深刻同情','以模仿并唤起罗马城黎明时分的声响与气氛','用纯音乐的体裁(如特性小品、交响曲、创意曲等)或曲式(如奏鸣曲式、回旋曲式、变奏曲式等)来建构歌剧形式的实践'];
 let reading=false;
 const quote=btn('论文原句',()=>{if(!cur)return;reading=!reading;press(quote,reading);quote.textContent=reading?'回到导听':'论文原句';promptLine()});
 const duet=btn('听另一处',()=>{if(!cur)return;const q=other(cur.loc[idx]);reset();show(recs.find(t=>t.loc.includes(q)).id,q,true)},'f-twin');
 const layer=btn('跟看伴奏',()=>{const live=stage.classList.toggle('b-layer');press(layer,live);layer.textContent=live?'看全谱':cur?.id===4?'跟看乐队':'跟看伴奏'},'f-twin');
 side.append(el('div','f-key',el('span','f-buttons',duet,layer),el('span','f-guide',el('i','f-dot'),' 人声　',el('i','f-dot f-orch'),' 器乐'),meter));
 const tracks=recs.map(t=>{
  const track=el('span','f-track'),needle=el('i','f-needle'),len=t.cues.at(-1);
  const seg=(x,y,c)=>{const a=el('i',c);a.style.left=x/len*100+'%';a.style.width=(y-x)/len*100+'%';track.append(a)};
  const span=(a,b,c)=>seg(t.cues[a-t.loc[0]],t.cues[b-t.loc[0]],c);
  for(const q of t.loc){const who=caps[q-1][0];span(q,q+1,['乐队','钟声','弦乐'].includes(who)?'f-orch':'f-call')}
  for(const q of t.loc){const i=t.loc.indexOf(q);if(i)seg(t.cues[i],t.cues[i]+.13,'f-mark')}
  track.style.width=len/206.12*100+'%';for(const q of [52,143,147,149,155,158,161,166]){const j=t.loc.indexOf(q);if(j>=0)seg(t.cues[j],t.cues[j]+.55,'d-cut')}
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
 function promptLine(){ask.textContent=reading&&cur?'杨燕迪 · 第'+(cur.ref+5)+'页　「'+quotes[cur.id-1]+'」':lists[+menu.value][2]}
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
  note.textContent=parts[0]+'　／　'+(cur.id===5?passages[g][1]:cur.name);
  layer.hidden=cur.id===3;
  if(cur.id===4){layer.textContent=stage.classList.contains('b-layer')?'看全谱':'跟看乐队'}else layer.textContent=stage.classList.contains('b-layer')?'看全谱':'跟看伴奏';
  const alt=other(q);duet.textContent='听「'+titles[alt-1]+'」';
  duet.title='跳至对照处 · '+caps[alt-1][0]+' · '+titles[alt-1];
  if(!seq.length)msg.textContent='原刊第 '+(cur.ref+5)+' 页 · '+([1,2,5].includes(cur.id)?'延伸选段':'文中场景')+'　／　'+cur.cast;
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
  const res=await fetch(new URL('./drama.bin?v=1',import.meta.url),{signal:request.signal});if(!res.ok)throw Error();
  const data=await unlock(new Uint8Array(await res.arrayBuffer()));if(dead)return;
  const view=new DataView(data);let off=0;
  function url(type){const len=view.getUint32(off,true);off+=4;const u=URL.createObjectURL(new Blob([data.slice(off,off+len)],{type}));urls.push(u);off+=len;return u}
  for(const im of images){
   const image=h('img',{src:url('image/webp'),alt:im.pg,draggable:false});
   const box=el('div','b-score',image,el('div','f-mask'));box.querySelector('.f-mask').style.height=im.mask+'%';box.style.aspectRatio=im.w+'/'+im.h;box.style.setProperty('--ar',im.w/im.h);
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
 dlg.append(el('div','b-top',el('strong','b-title','音乐怎样推动戏剧'),el('span','b-by','杨燕迪《论歌剧音乐的戏剧功能》'),el('div','b-tools',quote,zoom,btn('关闭 ×',close))),
 el('div','b-line v-rail',sel,btn('‹',()=>jump(-1)),pos,btn('›',()=>jump(1))),el('div','v-keys',...jumps),stage,
 el('div','b-foot',el('div','b-subline',caption,sub),el('div','b-panel',el('div','b-line',menu,btn('开始对听',chain,'b-primary'),again),audio,el('div','b-line',btn('从头听',()=>{if(cur){reset();show(cur.id,cur.loc[0],true)}}),bar,clip,speed)),msg));
 if(!dlg.room)dlg.room={cues:()=>cur?cur.cues:[],marks:()=>cur?passages.filter(([n])=>cur.loc.includes(n)).map(([n,v])=>({t:cur.cues[cur.loc.indexOf(n)],label:v})):[]};
 document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();close()};dlg.onclick=e=>{if(e.target===dlg)close()};
 dlg.onkeydown=e=>{e.stopPropagation();if(!e.target.closest('audio,select')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}};
 const paras=Array.from(article.querySelectorAll('p[data-page]'));
 const links=[['未经世故的','刻画人物 · 巧巧桑与孩子告别',1,1],['最重要的戏剧动作','支持动作 · 衣帽间的门开了',2,38],['具备悲悯情怀','转换时空 · 沃采克退场后的间奏',3,60],['不同音高与组合','渲染气氛 · 罗马黎明的晨钟',4,112],['来建构歌剧形式','塑造结构 · 玛丽读经的主题与七次变奏',5,140]].map(([key,name,id,q])=>{
  const link=btn('▶ '+name,e=>{e.stopPropagation();open(id,true,q)},'bells408-entry drama26-in');
  const para=paras.find(p=>p.textContent.replace(/\s/g,'').includes(key))||paras.find(p=>+p.dataset.page===recs[id-1].ref);para?.after(link);link.dataset.key=key;return link
 });
 const tool=btn('▶ 五种戏剧功能',()=>open(4,false,124),'v-open');node.querySelector('.mp-bar-actions')?.append(tool);
 if(Number.isInteger(at)&&recs[at-1])open(at,false,cue||1)
 return ()=>{dead=true;request.abort();close();dlg.remove();tool.remove();links.forEach(x=>x.remove());urls.forEach(u=>URL.revokeObjectURL(u))}
}
