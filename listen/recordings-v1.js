// Data layer only. The caller supplies the workbench's authenticated open(bytes, label).
export const datasets = Object.freeze({
  'm-p12': Object.freeze({id:'bach12', file:'./bach12/prelude.bin?v=1'}),
  'm-p186': Object.freeze({id:'part186', file:'./part186/listen.bin?v=1'}),
  'm-p314': Object.freeze({id:'temp314', file:'./temp314/listen.bin?v=1'}),
  'm-p13': Object.freeze({id:'meyer13', file:'./meyer13/listen.bin?v=1'}),
  'm-p15': Object.freeze({id:'reti15', file:'./reti15/listen.bin?v=1'}),
  'm-p128': Object.freeze({id:'motto128', file:'./motto128/listen.bin?v=1'}),
  'm-p114': Object.freeze({id:'reverse114', file:'./reverse114/listen.bin?v=1'}),
  'm-p118': Object.freeze({id:'verse118', file:'./verse118/listen.bin?v=1'}),
  'm-p82': Object.freeze({id:'ars82', file:'./ars82/listen.bin?v=1'}),
  'm-p110': Object.freeze({id:'voir110', file:'./voir110/listen.bin?v=1'}),
  'm-p86': Object.freeze({id:'maria86', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/0d/0db15d751fce1b6e077f9e9985099d26499f4ff280371ccac9a5f562047327cc.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/0d/0db15d751fce1b6e077f9e9985099d26499f4ff280371ccac9a5f562047327cc.bin', size:9445482}),
  'm-p87': Object.freeze({id:'mass87', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/69/6944436206fbb2ec29dc4ba4cdbf1e0c7a0f686fafc2c6a769d9a4bac6bb8312.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/69/6944436206fbb2ec29dc4ba4cdbf1e0c7a0f686fafc2c6a769d9a4bac6bb8312.bin', size:39109217}),
  'm-p106': Object.freeze({id:'thesis106', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/92/92473477184b47dd346df46a5417ea4b2a092c8fe6bb4715483d1f13ff9f6b03.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/92/92473477184b47dd346df46a5417ea4b2a092c8fe6bb4715483d1f13ff9f6b03.bin', size:24885747}),
  'm-p99': Object.freeze({id:'chantilly99', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3c/3c5df6eabf3b406e77e93ddf8928aec58b2f8828f580187691a7a70e241208a7.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3c/3c5df6eabf3b406e77e93ddf8928aec58b2f8828f580187691a7a70e241208a7.bin', size:24629602}),
  'm-p50': Object.freeze({id:'tradition50', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/94/94877fe445bfe69c4071084e8dab30925c13e4689967db37f2d0678590d25579.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/94/94877fe445bfe69c4071084e8dab30925c13e4689967db37f2d0678590d25579.bin', size:21248274}),
  'm-p187': Object.freeze({id:'colour187', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/68/681163395e32ce66b26e6470100ff56cc24344f267e0df75d1a013b85bf25804.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/68/681163395e32ce66b26e6470100ff56cc24344f267e0df75d1a013b85bf25804.bin', size:5657679}),
  'm-p11': Object.freeze({id:'axis11', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/84/84fb76c5a07c609dbb9a649fb0882c720368fa0b0fc5f68c23b4a7a469f9c6b6.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/84/84fb76c5a07c609dbb9a649fb0882c720368fa0b0fc5f68c23b4a7a469f9c6b6.bin', size:1701274}),
  'm-p225': Object.freeze({id:'entropy225', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/31/31f4212718219667c5d71f3ff638c1b009c5ee9d26224228e2aed22bab7a7623.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/31/31f4212718219667c5d71f3ff638c1b009c5ee9d26224228e2aed22bab7a7623.bin', size:5337704}),
  'm-p348': Object.freeze({id:'hearing348', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/0c/0c1e29dc360aec3a7f8aa4d25e92b633ee091f2e1862b067e774c3b84819f737.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/0c/0c1e29dc360aec3a7f8aa4d25e92b633ee091f2e1862b067e774c3b84819f737.bin', size:2604946}),
  'm-p136': Object.freeze({id:'poetics136', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/64/641fc5fc5c117e082fc3e08332d9bc300950fa27a3a137082f9f8cfdf541e5f6.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/64/641fc5fc5c117e082fc3e08332d9bc300950fa27a3a137082f9f8cfdf541e5f6.bin', size:2264532}),
  'm-p169': Object.freeze({id:'rows169', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/fa/fa566832e4d64460088d2c8b95d74c9738261ba3d9754549b3a28cbc5cc78184.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/fa/fa566832e4d64460088d2c8b95d74c9738261ba3d9754549b3a28cbc5cc78184.bin', size:7831485}),
  'm-p431': Object.freeze({id:'keys431', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/e2/e2fc5d485dd3f8cbf86b93422c19cd598dbd582c339e08d6b1d5b960b63884ec.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/e2/e2fc5d485dd3f8cbf86b93422c19cd598dbd582c339e08d6b1d5b960b63884ec.bin', size:11166878}),
  'm-p430': Object.freeze({id:'keys430', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/2d/2de761d743780147cd74006c8fa889acec8c9724e7e42836e4af6f0c15864247.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/2d/2de761d743780147cd74006c8fa889acec8c9724e7e42836e4af6f0c15864247.bin', size:23387057}),
  'm-p428': Object.freeze({id:'layers428', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/2a/2a3bf8c2365cf02098c5f9118c455a076019a21f81b23645d6c2b10cbc1b68ac.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/2a/2a3bf8c2365cf02098c5f9118c455a076019a21f81b23645d6c2b10cbc1b68ac.bin', size:15986073}),
  'm-p425': Object.freeze({id:'rhetoric425', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/cd/cd51282d67b581ca791f281714d857c8bd72ff2f7cb7c479f283ac4da89a0f9f.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/cd/cd51282d67b581ca791f281714d857c8bd72ff2f7cb7c479f283ac4da89a0f9f.bin', size:25016261}),
  'm-p426': Object.freeze({id:'forms426', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/4e/4ec4dd488547e3ae52b53c4d39c13ca1f7e82ba9c0baceec35eb265d61a95e88.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/4e/4ec4dd488547e3ae52b53c4d39c13ca1f7e82ba9c0baceec35eb265d61a95e88.bin', size:27111345}),
  'm-p433': Object.freeze({id:'colour433', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/48/48f5d2189611d16e6b7548e9954fea412b7c8f6afc39eaa6363f048a9fecff32.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/48/48f5d2189611d16e6b7548e9954fea412b7c8f6afc39eaa6363f048a9fecff32.bin', size:9891266}),
  'm-p432': Object.freeze({id:'rhythm432', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/bc/bc455d89cb446938e459c6d8e288446249b165621194f0cf447a02cc8e0549e4.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/bc/bc455d89cb446938e459c6d8e288446249b165621194f0cf447a02cc8e0549e4.bin', size:15241479}),
  'm-p427': Object.freeze({id:'mesh427', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/08/08f0c6af4b2628bda03797e7adfd1d359afd0bd323831bf0cca45284c1653af7.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/08/08f0c6af4b2628bda03797e7adfd1d359afd0bd323831bf0cca45284c1653af7.bin', size:7228181}),
  'm-p429': Object.freeze({id:'voices429', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/51/51f31633120b324e75a8798fc1bd6778ec2ffba286b8de558bbfff84a893730c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/51/51f31633120b324e75a8798fc1bd6778ec2ffba286b8de558bbfff84a893730c.bin', size:9310457}),
  'm-p184': Object.freeze({id:'river184', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b7/b7535c00c60d2421952bea6613890b70c48e59aba0c1b22cf3c77bf146386343.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b7/b7535c00c60d2421952bea6613890b70c48e59aba0c1b22cf3c77bf146386343.bin', size:7284660}),
  'm-p199': Object.freeze({id:'gaudens199', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ac/ac7f68654d2e6c6e2a1d9588a9779233b9dd5e9186ac762d41bb31fb3b94902a.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ac/ac7f68654d2e6c6e2a1d9588a9779233b9dd5e9186ac762d41bb31fb3b94902a.bin', size:13162003}),
  'm-p192': Object.freeze({id:'camp192', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/95/958839c5c109e8b0ae7a56b05e4d2c2a4ed2094bb3a0192d14052404f6351c86.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/95/958839c5c109e8b0ae7a56b05e4d2c2a4ed2094bb3a0192d14052404f6351c86.bin', size:10680702}),
  'm-p194': Object.freeze({id:'newengland194', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/0e/0e372ff29bff7e1bee2078ed38ce63cf00c84d7165ee8b6b3b3d9ddc75017d30.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/0e/0e372ff29bff7e1bee2078ed38ce63cf00c84d7165ee8b6b3b3d9ddc75017d30.bin', size:32171404}),
  'm-p133': Object.freeze({id:'david133', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/f3/f3f63eb406ecb3f810ed46277c4cde7258bfe0781fdd650e8bb0ee993ee293ad.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/f3/f3f63eb406ecb3f810ed46277c4cde7258bfe0781fdd650e8bb0ee993ee293ad.bin', size:5530801}),
  'm-p327': Object.freeze({id:'hugo327', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/0b/0bc492614f3b783491a9d97acfa479d846318822e6b22bb6a59a0a54258a6c44.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/0b/0bc492614f3b783491a9d97acfa479d846318822e6b22bb6a59a0a54258a6c44.bin', size:3429270}),
  'm-p89': Object.freeze({id:'talea89', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d1/d19fa6f145c7fa9a3550cc7a48b4038a45bece6bdc70c329fe2e586f9f386887.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d1/d19fa6f145c7fa9a3550cc7a48b4038a45bece6bdc70c329fe2e586f9f386887.bin', size:8672277}),
  'm-p193': Object.freeze({id:'prism193', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b7/b7034fd6d6ef08db5b3ff3fc150a23090563e9da1c388dc13b43308bec5b1efb.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b7/b7034fd6d6ef08db5b3ff3fc150a23090563e9da1c388dc13b43308bec5b1efb.bin', size:4220941}),
  'm-p197': Object.freeze({id:'resonance197', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/da/dace47c47705bbc19007b771b50cc43f7ec595c853181c0e7e4a3f79a41818c2.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/da/dace47c47705bbc19007b771b50cc43f7ec595c853181c0e7e4a3f79a41818c2.bin', size:6892214}),
  'm-p200': Object.freeze({id:'passio200', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ab/ab27bdc3c4680fd9ec7f1ee514d14b3f7605a5832120f5ed1b5760d23176c595.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ab/ab27bdc3c4680fd9ec7f1ee514d14b3f7605a5832120f5ed1b5760d23176c595.bin', size:12715423}),
  'm-p198': Object.freeze({id:'sator198', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b7/b72e821f08eff1efdf395b8a9443972b31cbeef844021ca9d304dc60650641b1.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b7/b72e821f08eff1efdf395b8a9443972b31cbeef844021ca9d304dc60650641b1.bin', size:878615}),
  'm-p170': Object.freeze({id:'ruslan170', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/cf/cfe9945c96aa0cc8d1c0a3bf08bc4d2baf5a5af92752ccfa2e4a0439b30963bb.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/cf/cfe9945c96aa0cc8d1c0a3bf08bc4d2baf5a5af92752ccfa2e4a0439b30963bb.bin', size:2027606}),
  'm-p84': Object.freeze({id:'genitor84', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b0/b0853317413210d4c3ca9fccdfc6bdab4d4802ceca5bee593362f21f876638e3.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b0/b0853317413210d4c3ca9fccdfc6bdab4d4802ceca5bee593362f21f876638e3.bin', size:7443133}),
  'm-p38': Object.freeze({id:'puer38', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/cd/cdeee0fb734a47686ec003eacbb7e311c5f6c2b24dfdc63565fda9e1d93a8923.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/cd/cdeee0fb734a47686ec003eacbb7e311c5f6c2b24dfdc63565fda9e1d93a8923.bin', size:3196185}),
  'm-p404': Object.freeze({id:'gaud404', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/2b/2b8117f1f2d06a0e39c283fd2bca1272ba07e5065ac6b01f41ee6b1cc0f072a6.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/2b/2b8117f1f2d06a0e39c283fd2bca1272ba07e5065ac6b01f41ee6b1cc0f072a6.bin', size:3243965}),
  'm-p231': Object.freeze({id:'pulseline231', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ea/eaf614e2d9124682a013c80c3045d2b2860b5c870c12b588f01969c82010fdf7.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ea/eaf614e2d9124682a013c80c3045d2b2860b5c870c12b588f01969c82010fdf7.bin', size:2266850}),
  'm-p222': Object.freeze({id:'abschied222', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ba/baa369730a66796f5ef63d76392b03b4c6dc75847496fe83da5d638dd50d275f.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ba/baa369730a66796f5ef63d76392b03b4c6dc75847496fe83da5d638dd50d275f.bin', size:10285478}),
  'm-p102': Object.freeze({id:'cantus102', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/a5/a5a20560f1f96e025b00e40214e431783d11a7e82945938987362d5171fba9df.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/a5/a5a20560f1f96e025b00e40214e431783d11a7e82945938987362d5171fba9df.bin', size:5704239}),
  'm-p218': Object.freeze({id:'rimini218', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d1/d1a5b33e40e605d7ed06b038d2ce197c86b64f8fbbe998f93e51b453210df136.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d1/d1a5b33e40e605d7ed06b038d2ce197c86b64f8fbbe998f93e51b453210df136.bin', size:6068152}),
  'm-p226': Object.freeze({id:'flug226', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/cf/cfea766c1a3e0b501358cc8e69e7e39edb691f8edfc075ac3ad836b2903513e4.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/cf/cfea766c1a3e0b501358cc8e69e7e39edb691f8edfc075ac3ad836b2903513e4.bin', size:3403442}),
  'm-p228': Object.freeze({id:'sax228', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/8f/8f313a185a3a8c60c92c442b852ee768cef245f2df7657582a2c3f9b224d89f0.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/8f/8f313a185a3a8c60c92c442b852ee768cef245f2df7657582a2c3f9b224d89f0.bin', size:3036822}),
  'm-p229': Object.freeze({id:'simon229', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/a0/a0b8389691130ba5ea65dc8974d3d4599a1c62806e1bfd10cdf91d2ca189376d.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/a0/a0b8389691130ba5ea65dc8974d3d4599a1c62806e1bfd10cdf91d2ca189376d.bin', size:15953859}),
  'm-p456': Object.freeze({id:'pastoral456', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/1d/1d28da6f811b359ecb88cd91022c820788588c88a15e565a3c8e0e2c81a4f5e8.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/1d/1d28da6f811b359ecb88cd91022c820788588c88a15e565a3c8e0e2c81a4f5e8.bin', size:9573581}),
  'm-p458': Object.freeze({id:'pages458', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/4b/4b3aa5b8d55e2c5e87ad1ff87b658114a56a364f84f750fc1790f2ca6b16ef0a.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/4b/4b3aa5b8d55e2c5e87ad1ff87b658114a56a364f84f750fc1790f2ca6b16ef0a.bin', size:7148844}),
  'm-p143': Object.freeze({id:'motif143', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/af/af97f32b57d3e4e5fd39d979035b4b5507793f22ea5dc73f6292e500c81e2cb1.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/af/af97f32b57d3e4e5fd39d979035b4b5507793f22ea5dc73f6292e500c81e2cb1.bin', size:1489353}),
  'm-p347': Object.freeze({id:'signs347', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/08/082679a2b666793e0031ac9d30a0a8ca33640f4ced265521f93aba8f23e47fad.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/08/082679a2b666793e0031ac9d30a0a8ca33640f4ced265521f93aba8f23e47fad.bin', size:2380345}),
  'm-p129': Object.freeze({id:'songs129', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/30/30636ba935c2571349ea51a1f9e4347fc5cd108c7b99eea61f86f5e74151533d.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/30/30636ba935c2571349ea51a1f9e4347fc5cd108c7b99eea61f86f5e74151533d.bin', size:5219214}),
  'm-p126': Object.freeze({id:'herds126', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/9a/9a823eac538c3f17dfad3b407adf6cd181e4c119ede693561378a7a451d5cae2.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/9a/9a823eac538c3f17dfad3b407adf6cd181e4c119ede693561378a7a451d5cae2.bin', size:16068251}),
  'm-p67': Object.freeze({id:'elgar67', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/1b/1b6e67308233fc2e8fcf66de9a25675def6e2f996150de4b04e75886caafb668.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/1b/1b6e67308233fc2e8fcf66de9a25675def6e2f996150de4b04e75886caafb668.bin', size:10822092}),
  'm-p55': Object.freeze({id:'imit55', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/8b/8b0cad9756608b197fceca3ab873a13fc7467d95b9329cab6399747a229aa7f7.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/8b/8b0cad9756608b197fceca3ab873a13fc7467d95b9329cab6399747a229aa7f7.bin', size:417164}),
  'm-p117': Object.freeze({id:'earth117', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/93/934e98f34a90f90aa2d5b43623f357a789644ec4a970ea5938ca42b0e02fef34.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/93/934e98f34a90f90aa2d5b43623f357a789644ec4a970ea5938ca42b0e02fef34.bin', size:13832260}),
  'm-p47': Object.freeze({id:'ninth047', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/db/dbbcde35b9be219ebaab44b26f445505edb5d90df901e6148c5c9050ec22ff93.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/db/dbbcde35b9be219ebaab44b26f445505edb5d90df901e6148c5c9050ec22ff93.bin', size:5175024}),
  'm-p71': Object.freeze({id:'rore071', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/35/359bf223651eafc2af797a57e2734932655b5d44ee376fb7eff87201aec9e777.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/35/359bf223651eafc2af797a57e2734932655b5d44ee376fb7eff87201aec9e777.bin', size:3394076}),
  'm-p116': Object.freeze({id:'march116', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/68/68ec88cb288d23a2a2181197d8596c4a3cbf577756fc8cef61143d53bf55d809.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/68/68ec88cb288d23a2a2181197d8596c4a3cbf577756fc8cef61143d53bf55d809.bin', size:3897065}),
  'm-p78': Object.freeze({id:'abelard78', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/58/58bef38eb7f209964b4fa5a31e9192a3d2a3f39f28cce1d464bd6a309d9abd74.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/58/58bef38eb7f209964b4fa5a31e9192a3d2a3f39f28cce1d464bd6a309d9abd74.bin', size:17530659}),
  'm-p79': Object.freeze({id:'schumann79', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/2b/2bc0dd0dbc6b55ce5419f732a81633ed123992f9a4c01253895fbeb90e060531.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/2b/2bc0dd0dbc6b55ce5419f732a81633ed123992f9a4c01253895fbeb90e060531.bin', size:14011316}),
  'm-p80': Object.freeze({id:'schumann80', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b8/b840232bafb362c1152eb827a4fcddd02edde279c629bc4803928bc55e5356d6.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b8/b840232bafb362c1152eb827a4fcddd02edde279c629bc4803928bc55e5356d6.bin', size:3700893}),
  'm-p119': Object.freeze({id:'humour119', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3d/3d0a2989e2fb697bd6512329e4f5090c75a4c7438c6f80a6b81c71dc41162831.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3d/3d0a2989e2fb697bd6512329e4f5090c75a4c7438c6f80a6b81c71dc41162831.bin', size:14307906}),
  'm-p115': Object.freeze({id:'allude115', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d9/d9b46f28e0d3fdc6941a15c1126d2888e998633e3329efda8a97dc4f23aa2604.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d9/d9b46f28e0d3fdc6941a15c1126d2888e998633e3329efda8a97dc4f23aa2604.bin', size:9704633}),
  'm-p171': Object.freeze({id:'chant171', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/4b/4b7a03f75212ff6ecdf21511d4c3b5f424113014647d047ae46d78756e158062.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/4b/4b7a03f75212ff6ecdf21511d4c3b5f424113014647d047ae46d78756e158062.bin', size:8086575}),
  'm-p123': Object.freeze({id:'parody123', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d6/d6c15dd78a7148efec8924932c170bb531bb633b45ef68832567f2d0cf0e3525.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d6/d6c15dd78a7148efec8924932c170bb531bb633b45ef68832567f2d0cf0e3525.bin', size:14096374}),
  'm-p122': Object.freeze({id:'rondeau122', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/37/378b59b536d0c7d850ea1f4720ee5506b82db679914bc5bc36422d9667b46604.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/37/378b59b536d0c7d850ea1f4720ee5506b82db679914bc5bc36422d9667b46604.bin', size:15432666}),
  'm-p124': Object.freeze({id:'edward124', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/f4/f4cca9d4051896f74605b8cab483f789a27ec940e7de4f4cf624f43d92764a44.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/f4/f4cca9d4051896f74605b8cab483f789a27ec940e7de4f4cf624f43d92764a44.bin', size:9465125}),
  'm-p113': Object.freeze({id:'andante113', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/97/971ab014eb909b785b0c74329a534a7f7391b0cf7735acc6fd83282b54470468.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/97/971ab014eb909b785b0c74329a534a7f7391b0cf7735acc6fd83282b54470468.bin', size:18245675}),
  'm-p155': Object.freeze({id:'sense155', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/5f/5f673a0177548bfe55142726725061f14f840e48bc56940841df334ba94c7381.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/5f/5f673a0177548bfe55142726725061f14f840e48bc56940841df334ba94c7381.bin', size:25599970}),
  'm-p70': Object.freeze({id:'poetry70', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b8/b8392532baf0f0e126eb3c7590eb9a4b63efa3879457c85bcbd65eb16ef9a35e.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b8/b8392532baf0f0e126eb3c7590eb9a4b63efa3879457c85bcbd65eb16ef9a35e.bin', size:20201111}),
  'm-p135': Object.freeze({id:'wagner135', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/a9/a9f3de13d670af0ff4aaa93ab8d1805f7ebce816ac81760f1c86e6b1b674f4ee.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/a9/a9f3de13d670af0ff4aaa93ab8d1805f7ebce816ac81760f1c86e6b1b674f4ee.bin', size:18220160}),
  'm-p125': Object.freeze({id:'dvorak125', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3d/3d328596615a269cc3ae5e9afa2f1c58e1a0e27b93bc8bd70e5cbebbd5e5ecc1.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3d/3d328596615a269cc3ae5e9afa2f1c58e1a0e27b93bc8bd70e5cbebbd5e5ecc1.bin', size:6676645}),
  'm-p139': Object.freeze({id:'intertext139', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/2b/2bc10f1947cd758a4cafd9661c45c39af464587556efb117b696827b93b70017.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/2b/2bc10f1947cd758a4cafd9661c45c39af464587556efb117b696827b93b70017.bin', size:2419607}),
  'm-p140': Object.freeze({id:'mozart140', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d1/d1ca76d1f67d609e4ada970129661200bd4888fcb08b03a37e7fb27f200751f0.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d1/d1ca76d1f67d609e4ada970129661200bd4888fcb08b03a37e7fb27f200751f0.bin', size:389875}),
  'm-p147': Object.freeze({id:'tristanpelleas147', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/4b/4ba49dfde28ff0100fbdd358cec916437a9f685246267b86467e9e1efa3ba6ee.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/4b/4ba49dfde28ff0100fbdd358cec916437a9f685246267b86467e9e1efa3ba6ee.bin', size:1747273}),
  'm-p475': Object.freeze({id:'operarondo475', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/67/6794263d126d61c43ab085af6cedb6d1b664b08c75443f8b11758746c03096da.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/67/6794263d126d61c43ab085af6cedb6d1b664b08c75443f8b11758746c03096da.bin', size:6938000}),
  'm-p473': Object.freeze({id:'operarondo473', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3e/3efda8fe68fc63544dcfc220c391003309a9352dbabb64dc0d6c38c779fc70f2.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3e/3efda8fe68fc63544dcfc220c391003309a9352dbabb64dc0d6c38c779fc70f2.bin', size:7256111}),
  'm-p138': Object.freeze({id:'autonomy138', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/08/088719febbcd278384521788a89f5ce7565f4be37ecdf0189cd420c0672215e3.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/08/088719febbcd278384521788a89f5ce7565f4be37ecdf0189cd420c0672215e3.bin', size:2437489}),
  'm-p101': Object.freeze({id:'tournai101', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/f5/f5a205b3a5ec25c4343faecc798fb774547dd2dcd9c6de955056231cc9ba00ff.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/f5/f5a205b3a5ec25c4343faecc798fb774547dd2dcd9c6de955056231cc9ba00ff.bin', size:2859337}),
  'm-p85': Object.freeze({id:'gloria85', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/23/2332c12fbd0fffafc8237039cad92a7c04929a81f662994da9d1ff4290aa43c2.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/23/2332c12fbd0fffafc8237039cad92a7c04929a81f662994da9d1ff4290aa43c2.bin', size:2651839}),
  'm-p148': Object.freeze({id:'lisztsigns148', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/e5/e56262ca5f13cf15d1c5322c04ac4668181f9f883d820baf4a6025f90d4df0f8.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/e5/e56262ca5f13cf15d1c5322c04ac4668181f9f883d820baf4a6025f90d4df0f8.bin', size:1593495}),
  'm-p144': Object.freeze({id:'process144', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3e/3e206c681cd627476bb955d60c95e0d181ab2a527ce6690ae3509d1017a89ff0.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3e/3e206c681cd627476bb955d60c95e0d181ab2a527ce6690ae3509d1017a89ff0.bin', size:885938}),
  'm-p345': Object.freeze({id:'danuser345', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d8/d875c3598619ccd30a0c19637d88d68b878624e62d1db047a6417b00cfef0299.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d8/d875c3598619ccd30a0c19637d88d68b878624e62d1db047a6417b00cfef0299.bin', size:4415739}),
  'm-p224': Object.freeze({id:'kurtag224', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/41/41cdd77a8270174113d79d35ed4d500cbd8d5c1dd39f91af5f8311793be57b3b.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/41/41cdd77a8270174113d79d35ed4d500cbd8d5c1dd39f91af5f8311793be57b3b.bin', size:1350888}),
  'm-p220': Object.freeze({id:'fiori220', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/d8/d81eda4313f23f822b48b5549b60a3617674738f04ba34f30581ade4f7f938d6.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/d8/d81eda4313f23f822b48b5549b60a3617674738f04ba34f30581ade4f7f938d6.bin', size:510732}),
  'm-p215': Object.freeze({id:'ohime215', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/66/66d7023c9cfece206a58b16b264ff3baec9590bf26af99c1dd7a489ac99e4f7d.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/66/66d7023c9cfece206a58b16b264ff3baec9590bf26af99c1dd7a489ac99e4f7d.bin', size:549538}),
  'm-p214': Object.freeze({id:'venezia214', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/14/14dcdfa254c0147142b8549ac9c643a51cdccbd278295657c1e5b9a06dc51e11.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/14/14dcdfa254c0147142b8549ac9c643a51cdccbd278295657c1e5b9a06dc51e11.bin', size:1135590}),
  'm-p358': Object.freeze({id:'moolihua358', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3e/3e6ca7a7a00411a9ae338ac36007fed7fcbdeebd5b5496c032f6b321b9544d35.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3e/3e6ca7a7a00411a9ae338ac36007fed7fcbdeebd5b5496c032f6b321b9544d35.bin', size:2123966}),
  'm-p419': Object.freeze({id:'messiaen419', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/97/97d470aacc2b05c54353d9bb88c939b58b51a50e47ac095b9ad3e6b7e080d41c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/97/97d470aacc2b05c54353d9bb88c939b58b51a50e47ac095b9ad3e6b7e080d41c.bin', size:2584410}),
  'm-p230': Object.freeze({id:'amarilli230', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/be/be3897493e4cf7b3bb975a2aca6d72fb3d1436f34e03252ea99f559d13e224a9.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/be/be3897493e4cf7b3bb975a2aca6d72fb3d1436f34e03252ea99f559d13e224a9.bin', size:1551735}),
  'm-p439': Object.freeze({id:'starenko439', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b8/b8e7b6cd96d1c57887ac739caf9e38f06dacbd32b84508577a3041bd6cfc0063.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b8/b8e7b6cd96d1c57887ac739caf9e38f06dacbd32b84508577a3041bd6cfc0063.bin', size:635207}),
  'm-p441': Object.freeze({id:'jenufa441', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ce/ceb8692a96fd5c3618dabde2c96da8db323010a629e01591e746c4b1f7934760.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ce/ceb8692a96fd5c3618dabde2c96da8db323010a629e01591e746c4b1f7934760.bin', size:2786525}),
  'm-p442': Object.freeze({id:'jenufa442', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/74/74ff250f2b968984d55c7e3def5aa34a4180d3f7d0587e62a85448fdc6475e4c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/74/74ff250f2b968984d55c7e3def5aa34a4180d3f7d0587e62a85448fdc6475e4c.bin', size:7609806}),
  'm-p103': Object.freeze({id:'kyrie103', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/2c/2c39daaa67a6cc69b291a69b708d93104e88f597d744b63966fbbffd3fe13118.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/2c/2c39daaa67a6cc69b291a69b708d93104e88f597d744b63966fbbffd3fe13118.bin', size:903228}),
  'm-p91': Object.freeze({id:'abelard91', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/fc/fca46520224c13332917a355cf86dbe93e6ae3b8dde75c258aad5cc2e97e94c2.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/fc/fca46520224c13332917a355cf86dbe93e6ae3b8dde75c258aad5cc2e97e94c2.bin', size:2986114}),
  'm-p154': Object.freeze({id:'tristan154', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/f0/f0e5eafac8ff732df33dbb0ca311a503f1e2795c5801bf3235690770b2eb63d4.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/f0/f0e5eafac8ff732df33dbb0ca311a503f1e2795c5801bf3235690770b2eb63d4.bin', size:1909763}),
  'm-p76': Object.freeze({id:'mahler76', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/85/852800971ae1d36a16869000294b9d72384534bdf0b45eaa8749530f354bc02b.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/85/852800971ae1d36a16869000294b9d72384534bdf0b45eaa8749530f354bc02b.bin', size:6613626}),
  'm-p333': Object.freeze({id:'ballade333', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/44/4476ae6172f07f7a29d141cf152154791deda9ca9f2e273af8caf0959fb4d994.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/44/4476ae6172f07f7a29d141cf152154791deda9ca9f2e273af8caf0959fb4d994.bin', size:2720285}),
  'm-p150': Object.freeze({id:'ballade150', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/90/90844834ceffc5ea7d17b273c89c203964ca15a04d5f378cfb27becab83da6eb.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/90/90844834ceffc5ea7d17b273c89c203964ca15a04d5f378cfb27becab83da6eb.bin', size:2628657}),
  'm-p151': Object.freeze({id:'berlioz151', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/69/6986c5d622230acbe478b327f98445a6575b29fd17c2797158f5e07ae6da1c05.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/69/6986c5d622230acbe478b327f98445a6575b29fd17c2797158f5e07ae6da1c05.bin', size:5089820}),
  'm-p444': Object.freeze({id:'onegin444', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b4/b438f364f14fcf3004ab1d9ac0bf03939866cafac3499023010550881275c537.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b4/b438f364f14fcf3004ab1d9ac0bf03939866cafac3499023010550881275c537.bin', size:7935520}),
  'm-p7': Object.freeze({id:'tristan7', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/3e/3e3da5852e921c3a69d7d929106e885a57200913e04aa6a3235d7cbdc628e430.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/3e/3e3da5852e921c3a69d7d929106e885a57200913e04aa6a3235d7cbdc628e430.bin', size:3586081}),
  'm-p35': Object.freeze({id:'yao35', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/89/89c576be097b7338a535cb39294fcf2056b291f90b76290341da79d24121bebe.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/89/89c576be097b7338a535cb39294fcf2056b291f90b76290341da79d24121bebe.bin', size:1345537}),
  'm-p53': Object.freeze({id:'yao53', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/03/03016feea49a7edc5a36611750e94228c347473ecf5e6242712ca35da504822b.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/03/03016feea49a7edc5a36611750e94228c347473ecf5e6242712ca35da504822b.bin', size:2370880}),
  'm-p421': Object.freeze({id:'dutchman421', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/68/6827996002e4848c815863c4b7cc2a9704f298bb915429c51d060d9d722db04d.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/68/6827996002e4848c815863c4b7cc2a9704f298bb915429c51d060d9d722db04d.bin', size:3024524}),
  'm-p56': Object.freeze({id:'yao56', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/6e/6e68342d47d4f12182ec89b395112885f5348923dcd8aa64115f69db676ff182.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/6e/6e68342d47d4f12182ec89b395112885f5348923dcd8aa64115f69db676ff182.bin', size:2217897}),
  'm-p331': Object.freeze({id:'nixtitle331', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/bd/bdeb1844632813b098ade2486b51496220cb7c27370488a38ae388c9817da190.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/bd/bdeb1844632813b098ade2486b51496220cb7c27370488a38ae388c9817da190.bin', size:1730465}),
  'm-p449': Object.freeze({id:'ye449', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/71/71f830cc130f670aaf0edb4682d3c6a3995b71389277ec954e5e3fc702a890f8.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/71/71f830cc130f670aaf0edb4682d3c6a3995b71389277ec954e5e3fc702a890f8.bin', size:1708599}),
  'm-p440': Object.freeze({id:'janacek440', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/7c/7c89b6cc274ceb42621af71155d55e2b784819c4eccf222f2520c09499b6a608.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/7c/7c89b6cc274ceb42621af71155d55e2b784819c4eccf222f2520c09499b6a608.bin', size:2033585}),
  'm-p318': Object.freeze({id:'yaochopin318', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/a5/a5128d847a0b1ce7db0093c5cf2834a7df29683526f316671da6bb2c17f7217c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/a5/a5128d847a0b1ce7db0093c5cf2834a7df29683526f316671da6bb2c17f7217c.bin', size:5871887}),
  'm-p438': Object.freeze({id:'katya438', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/03/0338435f0bc34f522e5bef45172293294ba9ad0377e9ec24a93f0f077b93694f.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/03/0338435f0bc34f522e5bef45172293294ba9ad0377e9ec24a93f0f077b93694f.bin', size:9257217}),
  'm-p437': Object.freeze({id:'katya437', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ef/efe2861a4f7271f78d7827d37fa14f27f5d7214b8b50032b05dd2cdb943025dd.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ef/efe2861a4f7271f78d7827d37fa14f27f5d7214b8b50032b05dd2cdb943025dd.bin', size:1980532}),
  'm-p49': Object.freeze({id:'yaotonus49', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/4f/4f49e80721de51dbdd89520d39f50a95fba3723697e97a1f60a1caf3ef9926f0.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/4f/4f49e80721de51dbdd89520d39f50a95fba3723697e97a1f60a1caf3ef9926f0.bin', size:2252137}),
  'm-p45': Object.freeze({id:'yaopoly45', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/ae/aed21087588f96fc881578b7c9ab13f4ce5a14805e43fff7d1030218a7c78e50.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/ae/aed21087588f96fc881578b7c9ab13f4ce5a14805e43fff7d1030218a7c78e50.bin', size:902668}),
  'm-p402': Object.freeze({id:'yaoparody402', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/16/16f919c96b9707309d3d0ac77f8a912e43bcdad9aa171020c6387934b00c112d.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/16/16f919c96b9707309d3d0ac77f8a912e43bcdad9aa171020c6387934b00c112d.bin', size:8732869}),
  'm-p201': Object.freeze({id:'brahms201', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/a8/a8092b1c0d08dab0aa03c6bb7874cf85bd0c2d3bfa2e9c27cc29bffd94046011.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/a8/a8092b1c0d08dab0aa03c6bb7874cf85bd0c2d3bfa2e9c27cc29bffd94046011.bin', size:7112410}),
  'm-p61': Object.freeze({id:'yaopitch61', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/15/15958603ba9fb51be3e2f28ce81a4e8b727f9798c3478979323533792e9d8a59.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/15/15958603ba9fb51be3e2f28ce81a4e8b727f9798c3478979323533792e9d8a59.bin', size:726811}),
  'm-p342': Object.freeze({id:'mahler342', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/a6/a6401a806ac3f60afa918328f245e879fdf702176ea7b44f2e9a9afb36fb33ed.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/a6/a6401a806ac3f60afa918328f245e879fdf702176ea7b44f2e9a9afb36fb33ed.bin', size:380554}),
  'm-p88': Object.freeze({id:'sorbonne88', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/30/301d5351522cd44332bb06d2dbd40324c110312d6cb4d6506610059951b8daab.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/30/301d5351522cd44332bb06d2dbd40324c110312d6cb4d6506610059951b8daab.bin', size:3686268}),
  'm-p77': Object.freeze({id:'mahler77', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/b7/b73186278b8f9db13de8542ab6ef02ad262b6ab1f4bf055d5390dc5c4ad215be.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/b7/b73186278b8f9db13de8542ab6ef02ad262b6ab1f4bf055d5390dc5c4ad215be.bin', size:6869762}),
  'm-p51': Object.freeze({id:'kerman51', file:'https://a15888007552-source.github.io/thesis-listen-0/packs/0a/0a64b395eaf5a1add1566122f86ccb9c3b71b45f64c41fae20c42fa7b24294ee.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-0/main/packs/0a/0a64b395eaf5a1add1566122f86ccb9c3b71b45f64c41fae20c42fa7b24294ee.bin', size:5564352}),
  'm-p335': Object.freeze({id:'early335', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/d9/d9b9a8abc778793777af3161fff6933f289453f99c561e8977fb3bd046affdf0.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/d9/d9b9a8abc778793777af3161fff6933f289453f99c561e8977fb3bd046affdf0.bin', size:5208754}),
  'm-p338': Object.freeze({id:'early338', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/d1/d14c246a5ab13da6c9f206bc3412dcfdb8a87ff73311836780d46aa7f9a0b77a.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/d1/d14c246a5ab13da6c9f206bc3412dcfdb8a87ff73311836780d46aa7f9a0b77a.bin', size:5985490}),
  'm-p73': Object.freeze({id:'suntradition73', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/bd/bd5772937a8b288860ce09a28ff19dd03ddc2da1bf7bf78da221b7970086484f.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/bd/bd5772937a8b288860ce09a28ff19dd03ddc2da1bf7bf78da221b7970086484f.bin', size:3542303}),
  'm-p145': Object.freeze({id:'liusong145', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/28/28d5f8347bbd196a6a26326d0f7e9d75cb91f846cd6703465274325567f209a6.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/28/28d5f8347bbd196a6a26326d0f7e9d75cb91f846cd6703465274325567f209a6.bin', size:4571209}),
  'm-p66': Object.freeze({id:'sunclassic66', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/ef/ef3b9dc92474e462190d75adca6a2fd4ad2cf6e372bb3877d6921d3c56c56845.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/ef/ef3b9dc92474e462190d75adca6a2fd4ad2cf6e372bb3877d6921d3c56c56845.bin', size:4405355}),
  'm-p130': Object.freeze({id:'yuteach130', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/0d/0d0b70747986e0bfb60e8d3454559b6040a768cf609b14054b9328fde5c5ee27.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/0d/0d0b70747986e0bfb60e8d3454559b6040a768cf609b14054b9328fde5c5ee27.bin', size:2912984}),
  'm-p315': Object.freeze({id:'yangkivy315', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/bf/bff566225d4d67c1038377d76a15f09828b1cd1db2078b058abca84225f43f14.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/bf/bff566225d4d67c1038377d76a15f09828b1cd1db2078b058abca84225f43f14.bin', size:1382100}),
  'm-p340': Object.freeze({id:'feller340', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/25/2570f366c22e45afcf731e30c360187f3bef3833db6d5663e456662221150c50.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/25/2570f366c22e45afcf731e30c360187f3bef3833db6d5663e456662221150c50.bin', size:1546263}),
  'm-p463': Object.freeze({id:'zouyan463', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/5d/5d22e70747a3dff16925ed17053c96523b8cb0ffa2106ba4719b94e6c5808dd7.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/5d/5d22e70747a3dff16925ed17053c96523b8cb0ffa2106ba4719b94e6c5808dd7.bin', size:1541805}),
  'm-p305': Object.freeze({id:'yududuf305', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/ab/ab47a36408b6afe0f372d970055f1d7e561b433d57fe5a3eb630d9fe6096e3a9.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/ab/ab47a36408b6afe0f372d970055f1d7e561b433d57fe5a3eb630d9fe6096e3a9.bin', size:596057}),
  'm-p185': Object.freeze({id:'banives185', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/b3/b3e8a35a1ab20cabe107ee7d0bd0858149c5a0e302cafa0cf3e1c2676bccca9a.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/b3/b3e8a35a1ab20cabe107ee7d0bd0858149c5a0e302cafa0cf3e1c2676bccca9a.bin', size:1304382}),
  'm-p360': Object.freeze({id:'banpart360', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/db/db1df2636d8381a127da799e92c4dcdc43265d0370180930967fa0e3f518431e.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/db/db1df2636d8381a127da799e92c4dcdc43265d0370180930967fa0e3f518431e.bin', size:1414195}),
  'm-p450': Object.freeze({id:'banpart450', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/f4/f4c08b10aa99b151a752473246f7869cfeefdeae3d8f7cb6ff61f5103759b53a.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/f4/f4c08b10aa99b151a752473246f7869cfeefdeae3d8f7cb6ff61f5103759b53a.bin', size:1414241}),
  'm-p36': Object.freeze({id:'yaoyaping36', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/99/99858cc177a49de17e8c42ad91234294796728398d2d3453a5bbd1ecc7cae086.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/99/99858cc177a49de17e8c42ad91234294796728398d2d3453a5bbd1ecc7cae086.bin', size:2680421}),
  'm-p436': Object.freeze({id:'tuyankatya436', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/fb/fbf31bcd280028b2acf8fc877a0c26cfa98190fd0f33ba5324c2ce4ce9183d49.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/fb/fbf31bcd280028b2acf8fc877a0c26cfa98190fd0f33ba5324c2ce4ce9183d49.bin', size:2222549}),
  'm-p453': Object.freeze({id:'yurunyang453', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/12/120479cf987908ad493e2dbed2cbe26358c277785f3dc4627e38f8156bd608e8.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/12/120479cf987908ad493e2dbed2cbe26358c277785f3dc4627e38f8156bd608e8.bin', size:2267258}),
  'm-p457': Object.freeze({id:'liuxiaolong457', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/00/00a2af6c69874069fa31d478f7e30c1bcb6c465c7653ab8c025867e174f4d943.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/00/00a2af6c69874069fa31d478f7e30c1bcb6c465c7653ab8c025867e174f4d943.bin', size:7402317}),
  'm-p179': Object.freeze({id:'banlixia179', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/02/020600979de639a823d853e491d50343d05870de9d28c61a4e0c672e32c1162c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/02/020600979de639a823d853e491d50343d05870de9d28c61a4e0c672e32c1162c.bin', size:4848649}),
  'm-p181': Object.freeze({id:'banlixia181', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/9a/9a19daa1cbe780afddb1e4f9edc207c151c7c782e3b30918e5c551404076a0ea.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/9a/9a19daa1cbe780afddb1e4f9edc207c151c7c782e3b30918e5c551404076a0ea.bin', size:4445636}),
  'm-p182': Object.freeze({id:'banlixia182', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/13/1328862e0f8ff2fb4bf6c1fccb198c27e6d1184816a0a5cf2d5b86421065a6a4.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/13/1328862e0f8ff2fb4bf6c1fccb198c27e6d1184816a0a5cf2d5b86421065a6a4.bin', size:3426391}),
  'm-p359': Object.freeze({id:'banlixia359', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/7c/7cc9bb9300d119cbeb9c3e5934e04b47e869da2e0812c2c416279353d9b34272.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/7c/7cc9bb9300d119cbeb9c3e5934e04b47e869da2e0812c2c416279353d9b34272.bin', size:4349444}),
  'm-p451': Object.freeze({id:'banlixia451', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/01/0102780150c85c56a0cdc8e96a8378893f7784e58f871acd03ac36608416dc09.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/01/0102780150c85c56a0cdc8e96a8378893f7784e58f871acd03ac36608416dc09.bin', size:4349495}),
  'm-p400': Object.freeze({id:'yangyandi400', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/05/053913b78b0608b152bd4499dd263cc2147bcc48c96ff4b6d48b2cb4d03006d2.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/05/053913b78b0608b152bd4499dd263cc2147bcc48c96ff4b6d48b2cb4d03006d2.bin', size:3770294}),
  'm-p465': Object.freeze({id:'sunxingqun465', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/72/7238c685e91fda8bc7fd59760f21c3ecd06f08fc35413ccbad756b5ff23b682b.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/72/7238c685e91fda8bc7fd59760f21c3ecd06f08fc35413ccbad756b5ff23b682b.bin', size:5570801}),
  'm-p207': Object.freeze({id:'sunhongjie207', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/8d/8dc9aa0cae67a14e30519c3200a360027f9245759311cef3fb59b92e65ac508c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/8d/8dc9aa0cae67a14e30519c3200a360027f9245759311cef3fb59b92e65ac508c.bin', size:5926582}),
  'm-p209': Object.freeze({id:'sunhongjie209', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/ca/ca95ea77744dbfab72078cff3da9bb1bef34e64c7ec4882e457023acb784676c.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/ca/ca95ea77744dbfab72078cff3da9bb1bef34e64c7ec4882e457023acb784676c.bin', size:7578485}),
  'm-p409': Object.freeze({id:'xulufan409', file:'https://a15888007552-source.github.io/thesis-listen-1/packs/50/50c0cbabdb9e47377a655f0b77067c145141105aaa4d66c3c2e1c4925dcf7d63.bin', mirror:'https://raw.githubusercontent.com/a15888007552-source/thesis-listen-1/main/packs/50/50c0cbabdb9e47377a655f0b77067c145141105aaa4d66c3c2e1c4925dcf7d63.bin', size:2276860})
});

// New packs share the reader's access rules. Each address points to the same sealed bytes.
async function downloadPack(file, size, signal) {
  signal?.throwIfAborted();
  if(!size){
    const res=await fetch(new URL(file,import.meta.url),{signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('Listening data HTTP '+res.status);
    return new Uint8Array(await res.arrayBuffer());
  }
  const ctrl=new AbortController();
  const stop=()=>ctrl.abort(signal.reason);
  signal?.addEventListener('abort',stop,{once:true});
  let timer,reader;
  const active=()=>{
    clearTimeout(timer);
    timer=setTimeout(()=>ctrl.abort(new Error('Listening data timeout')),45000);
  };
  try {
    active();
    const res=await fetch(new URL(file,import.meta.url),{
      signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'
    });
    if(!res.ok)throw Error('Listening data HTTP '+res.status);
    if(!res.body){
      const buf=new Uint8Array(await res.arrayBuffer());
      if(buf.length!==size)throw Error('Listening data size');
      return buf;
    }
    const buf=new Uint8Array(size);
    reader=res.body.getReader();
    let pos=0;
    while(true){
      active();
      const {value,done}=await reader.read();
      if(done)break;
      if(pos+value.length>size)throw Error('Listening data size');
      buf.set(value,pos);
      pos+=value.length;
    }
    if(pos!==size)throw Error('Listening data size');
    return buf;
  } catch(e) {
    ctrl.abort();
    throw e;
  } finally {
    reader?.releaseLock();
    clearTimeout(timer);
    signal?.removeEventListener('abort',stop);
  }
}

export async function loadListening(doc,{open,signal}={}) {
  if(!Object.hasOwn(datasets,doc))throw new RangeError('Unknown listening paper');
  if(typeof open!=='function')throw new TypeError('Workbench open required');
  const {id,file,mirror,size}=datasets[doc];
  let sealed;
  try {
    sealed=await downloadPack(file,size,signal);
  } catch (error) {
    signal?.throwIfAborted();
    if(!mirror)throw error;
    sealed=await downloadPack(mirror,size,signal);
  }
  signal?.throwIfAborted();
  const bytes=await open(sealed,'listen:'+id);
  signal?.throwIfAborted();
  return parseListening(bytes,doc);
}

export function parseListening(payload,doc) {
  const data=payload instanceof Uint8Array?payload:new Uint8Array(payload);
  const dv=new DataView(data.buffer,data.byteOffset,data.byteLength);
  const check=x=>{if(!x)throw Error('Invalid listening data for '+doc)};
  let offset=0;
  function part() {
    check(offset+4<=data.length);
    const size=dv.getUint32(offset,true);
    offset+=4;
    check(size>0 && offset+size<=data.length);
    const slice=data.subarray(offset,offset+size);
    offset+=size;
    return slice;
  }
  const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(part()));
  check(m.version===1 && m.paper===doc && m.id===datasets[doc]?.id);
  const {figures,recording,cues,regions,routes,entries}=m;
  const images=new Map();
  figures.forEach((f,i)=>{
    const v=part();
    check(f.asset===i&&!images.has(f.id)&&f.width>0&&f.height>0&&v[0]===137&&v[1]===80);
    images.set(f.id,new Blob([v],{type:'image/png'}));
  });
  const audio=new Blob([part()],{type:'audio/mpeg'});
  check(offset===data.length && recording.asset===images.size && cues.length>0);
  cues.forEach((c,i)=>check(c.id===i+1 && c.t0===(i?cues[i-1].t1:0) && c.t1>c.t0 && m.quotes[c.quote]));
  check(cues.at(-1).t1===recording.duration);
  const byView=new Map();
  for(const r of regions) {
    const f=figures.find(f=>f.id===r.figure),[x,y,x2,y2]=r.box;
    check(f&&x>=0&&y>=0&&x<x2&&y<y2&&x2<=f.width&&y2<=f.height);
    const first=cues[r.first-1],last=cues[r.last-1];
    check(first&&last);
    r.t0??=first.t0;
    r.t1??=last.t1;
    check(r.t0>=first.t0&&r.t1<=last.t1&&r.t0<r.t1);
    if(!byView.has(r.view))byView.set(r.view,[]);
    byView.get(r.view).push(r);
  }
  if(recording.clips) {
    const tracks=recording.clips;
    check(tracks[0]?.first===1 && tracks.at(-1).last===cues.length);
    tracks.forEach((clip,i)=>{
      check(clip.id===i+1 && (!i||clip.first===tracks[i-1].last+1));
      check(clip.first<=clip.last && clip.t0===cues[clip.first-1]?.t0 && clip.t1===cues[clip.last-1]?.t1);
      for(const cue of cues.slice(clip.first-1,clip.last)) {
        check(cue.clip===clip.id && cue.view===clip.view);
        check(Math.abs(cue.sourceStart-clip.offset-cue.t0+clip.t0)<.001);
        check(Math.abs(cue.sourceEnd-clip.offset-cue.t1+clip.t0)<.001);
        const hit=byView.get(cue.view)?.some(r=>r.first<=cue.id&&r.last>=cue.id);
        check(cue.unscored?!hit:hit);
      }
    });
  }
  for(const t of routes)for(const s of t.steps) {
    check(s.t0===cues[s.first-1]?.t0&&s.t1===cues[s.last-1]?.t1&&s.t0<s.t1);
    for(let n=s.first;n<=s.last;n++)check((cues[n-1].unscored && cues[n-1].view===s.view) || byView.get(s.view)?.some(r=>r.first<=n&&n<=r.last));
  }
  for(const e of entries)check(routes[e.route]&&byView.get(e.view)?.some(r=>r.first<=e.cue&&r.last>=e.cue));
  check(entries[m.defaultEntry]);
  function at(time,view) {
    if(!Number.isFinite(time))throw new TypeError('Time in seconds required');
    let t=Math.min(recording.duration-1e-6,Math.max(0,time));
    let cue=cues.find(c=>t<c.t1);
    // A media seek can land a few microseconds before the requested cue.
    // Resolve the cue and its score rectangles at the same boundary.
    if (cue.id<cues.length && cue.t1-t<=0.000006) {
      t=cue.t1;
      cue=cues[cue.id];
    }
    view??=cue.view??'foreground';
    const active=byView.get(view)?.filter(r=>r.t0<=t&&t<r.t1)||[];
    return {cue,quote:m.quotes[cue.quote],active};
  }
  return {manifest:m,audio,images,at};
}
