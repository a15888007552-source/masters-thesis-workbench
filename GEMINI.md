# 硕士论文工作台的正文与原句索引

改原文、中译、标点、术语、脚注、OCR、分段、页序或重新打包正文时，保留用户最新校订，同步维护原句索引。不要回滚正文来适配旧坐标。以下流程适用于现有对读版本。

1. 从最新 main 开始，保留改动前的索引包、正文包与清单供本次校验。先写新正文密文、目录和 supplement53。读取器以 supplement53 的 hash 优先。不要手改索引包内部 hash 或只替换 pairs87 的文件名。
2. 在仓库根目录使用 Python 3.10+，安装 cryptography 和 rapidfuzz，并由安全环境提供工作台已有的 THESIS_READER_KEY。禁止把密钥写进代码、命令参数、提交、日志或对话。运行以下命令。

    python tools/sync_pairs.py --sync
    python tools/sync_pairs.py --check

3. 脚本只写新索引密文和 lock.json 中的 pairs87。新版正文若无对应旧文件，可从当前 HEAD 读取旧密文。核对脚本列出的 review 页，处理删除、重译、移页与跨页句。无法确认的句子保留待核，严禁套用旧位置。新增版本、页码重排、OCR 坐标或扫描图变化需重新对齐并核验框位置。新索引生成时使用 tools/sync_pairs.py 中的 guard 为每一页生成校验值，页码键为字符串。使用 UTF-16 计量位置。不要用旧的 source 或 zh 覆盖用户新改的正文。
4. 若校验失败，查明错误再发布。确认正文与每份索引可解密、文件名等于密文 SHA-256、版本号一致、每页校验值一致、坐标未越界。浏览器抽测本次修改页、相邻页、跨页高亮和手动改绑。保留手动批注。
5. 新正文、新索引、目录及清单同一提交。仅提交加密资料和必要代码，不提交明文及临时文件。推送前核对远端 main，遇到并发更新需在最新版本重新执行同步与检查。禁止强推。部署后从正式站复核本次更新的密文和点击定位。

# 网页脚本和样式的版本号

浏览器和离线缓存只认版本号。改了 index.html、shelf-cache.js 或任何脚本、样式、listen 和 masters 里的 .bin，推送前在仓库根目录运行：

    python tools/check_versions.py

退出码不是 0 就先改好再推，它会写明是哪个文件、各处写的是什么版本号。要守的规则只有三条：同一个文件在 index.html、shelf-cache.js、app.js 和其他脚本里写同一个版本号；index.html 用到的脚本和样式都列进 shelf-cache.js 的 shell；内容改了就换一个没用过的版本号，shell 里没有版本号的文件改了就换 release。

在一台电脑上第一次推送前运行一次下面这句，以后每次推送 main 都会先自动查一遍，没对上就不推：

    git config core.hooksPath tools/hooks

推上去以后，GitHub 上的「版本号检查」还会再查一遍。

## 找内容先用检索

要在工作台里找文章、文献、词条、原句或页码，先用技能 workbench-find。只能操作网页时，直接打开网址 #/ai?q=概念|foreign term&q=第二个概念，结果就在那一页；#/ai?read=ID:页-末页 看原文。能在页面里运行代码时用 await workbenchFind("概念|foreign term")，再用 await workbenchRead(id, 页, 末页, 版本) 读原页。不要逐页翻，也不要先上网搜。

加了新书、改了译文并且推送上线以后，每批在后台运行一次：python D:/tools/workbench-ops/wb-update.py（约 6 到 8 分钟，没有新内容会自己停）。它更新检索索引和原书页码，并上传、核对云端检索。不要同时开两个。

