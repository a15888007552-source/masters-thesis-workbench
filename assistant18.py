#!/usr/bin/env python3
"""Read the thesis library with Python 3 and cryptography. No browser or JS needed.

    python assistant18.py --list
    python assistant18.py --search "Busoni"
    python assistant18.py --chapter
    python assistant18.py --chapter part3 --section 2
    python assistant18.py --find "Arlecchino" --scope knyt --field text
    python assistant18.py --find "说白" --field notes
    python assistant18.py --doc 1918 --label 68
    python assistant18.py --doc a298 --scan 47
    python assistant18.py --doc entwurf --version 2 --page 19
    python assistant18.py --doc tagebuch --page 73
    python assistant18.py --check-backup notes.json
    python assistant18.py --chapter part3 --backup notes.json
    python assistant18.py --seal-backup notes.json
    python assistant18.py --restore-backup thesis-notes.sealed
    python assistant18.py --doc knyt --version 1 --page 3
    python assistant18.py --doc 1917 --pdf

Use THESIS_READER_KEY via a secret manager, or enter the separate assistant key
at the hidden terminal prompt. Never put the key in a URL, command argument,
chat, transcript or script. Only --pdf, --seal-backup and --restore-backup write
files. They create new files without overwriting originals. Both backup operations
work offline. Use the same independent key for restoration. Exported notes
are never uploaded. --backup overlays one export for the current query only.
All output and downloaded PDFs should be treated as private research material.
"""

import argparse
import base64
import getpass
import gzip
import hashlib
import http.client
import io
import time
import threading
import hmac
from urllib.parse import quote, urlencode
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import re
import sys
import unicodedata
import warnings

try:
    from cryptography.exceptions import InvalidTag
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
except ImportError:
    sys.exit("需要 cryptography。可使用 python -m pip install cryptography 安装。")


HOST = "a15888007552-source.github.io"
BASE = "/masters-thesis-workbench/vault/"
MIB = 1024 * 1024
CHAPTER = "thesis:v1:chapter:"


class ReaderError(Exception):
    pass


class Parser(argparse.ArgumentParser):
    def error(self, message):
        # argparse's default error may echo an accidentally pasted secret.
        self.exit(2, "命令参数无效。请用 --help 查看用法。\n")


def arguments():
    p = Parser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
               allow_abbrev=False)
    modes = p.add_mutually_exclusive_group(required=True)
    modes.add_argument("--list", action="store_true", help="列出书目和可用版本")
    modes.add_argument("--search", metavar="TITLE", help="检索作者、题名、选文、版本和书目编号")
    modes.add_argument("--chapter", nargs="?", const="", metavar="CHAPTER",
                       help="列出论文目录，或按 part3、序号或标题查看章节卡片")
    modes.add_argument("--doc", metavar="ID", help="读取指定文献，默认第一版首页")
    p.add_argument("--all", action="store_true", help="同时显示原有选文、线索和附件记录")
    p.add_argument("--version", type=int, metavar="N", help="版本序号，从 1 开始")
    p.add_argument("--page", type=int, metavar="N", help="实际页码，见书目中的 start 和 count")
    p.add_argument("--pdf", action="store_true", help="另存该版本完整 PDF，不覆盖已有文件")
    modes.add_argument("--find", metavar="WORDS", help="搜索原文、中译和批注，可限定 --scope 文献 ID")
    modes.add_argument("--check-backup", metavar="FILE", help="只读核对已导出的笔记，报告失效页码")
    modes.add_argument("--seal-backup", metavar="FILE", help="以独立阅读密钥加密本机导出的笔记，保留原文件")
    modes.add_argument("--restore-backup", metavar="FILE", help="把加密备份还原到新 JSON 文件，保留原文件")
    p.add_argument("--backup", metavar="FILE", help="在本次查询中读取一个本地导出或加密快照，不上传")
    p.add_argument("--scope", help="全文检索限定为指定文献的所有版本")
    p.add_argument("--field", choices=("text","zh","notes","all"), default="all")
    p.add_argument("--limit", type=int, default=20, help="全文检索结果上限，默认 20")
    p.add_argument("--section", type=int, help="指定章下的第几节，从 1 开始")
    p.add_argument("--label", help="按文献已标出的印页或叶号定位，不能与 --page 同用")
    p.add_argument("--scan", type=int, help="亲笔总谱全卷扫描序号，1 至 504")
    args = p.parse_args()
    if not args.doc and (args.version is not None or args.page is not None or args.pdf):
        p.error("doc")
    if args.version is not None and args.version < 1:
        p.error("version")
    if args.search is not None and not args.search.strip():
        p.error("title")
    if args.backup and (args.check_backup or args.seal_backup or args.restore_backup):
        p.error("backup")
    if args.doc == "" or not args.doc and (args.label is not None or args.scan is not None):
        p.error("doc")
    if sum(x is not None for x in (args.page,args.scan,args.label))>1 or args.scan is not None and args.version is not None:
        p.error("page")
    if args.section is not None and (not args.chapter or args.section<1):
        p.error("chapter")
    if args.find is None and (args.scope is not None or args.field!="all" or args.limit!=20):
        p.error("find")
    if args.find is not None and not args.find.strip() or not 1<=args.limit<=500:
        p.error("query")
    if args.pdf and any(x is not None for x in (args.scan,args.label)):
        p.error("pdf")
    return args


def decode(value, size):
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", value):
        raise ReaderError("密钥或封装格式无效。")
    data = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
    if len(data) != size or base64.urlsafe_b64encode(data).decode().rstrip("=") != value:
        raise ReaderError("密钥或封装长度无效。")
    return data


def assistant_key():
    value = os.environ.get("THESIS_READER_KEY")
    if value is None:
        if not sys.stdin.isatty():
            raise ReaderError("未配置 THESIS_READER_KEY。请在执行环境中安全注入独立阅读密钥。")
        with warnings.catch_warnings():
            warnings.simplefilter("error", getpass.GetPassWarning)
            value = getpass.getpass("AI 阅读密钥（隐藏输入） ")
    value=value.strip()
    if len(value) != 43:
        raise ReaderError("需要 43 字符的独立 AI 阅读密钥。")
    return decode(value, 32)


_transport=threading.local()


def address(path):
    """Blocks live in eight data repositories; only the lock file is beside the app. Same rule as tools/push_vault.py."""
    if path=="lock.json":
        return BASE + path
    k=int(path.split('/')[1][0],16)
    return f"/thesis-vault-{(k>>2)+(5 if k&2 else 0)}/{path}"


def fetch(path, limit):
    if not re.fullmatch(r"(?:lock\.json|[ctp]/[0-9a-f]{64}\.bin)", path):
        raise ReaderError("资源路径无效。")
    for attempt in range(3):
        conn = getattr(_transport,"conn",None) or http.client.HTTPSConnection(HOST, timeout=18)
        reusable=False
        try:
            conn.request("GET", address(path), headers={"Accept-Encoding":"identity",
                         "Cache-Control":"no-cache" if attempt or path=="lock.json" else "max-age=3600"})
            response=conn.getresponse()
            if response.status==200:
                data=response.read(limit+1)
                if len(data)>limit:
                    raise ReaderError("书库响应超出预期长度。")
                if response.length:
                    raise http.client.IncompleteRead(data)
                reusable=not response.will_close
                return data
            if response.status not in (408,425,429,500,502,503,504) or attempt==2:
                raise ReaderError(f"书库返回 HTTP {response.status}。")
        except (OSError,http.client.HTTPException):
            if attempt==2:
                raise
        finally:
            _transport.conn=conn if reusable else None
            if not reusable:conn.close()
        time.sleep(.4*(attempt+1))


def decrypt(cipher, payload, aad):
    if len(payload) < 28:
        raise ReaderError("密文分块不完整。")
    return cipher.decrypt(payload[:12], payload[12:], aad)


def block(cipher, folder, digest):
    if folder not in ("c", "t", "p") or not re.fullmatch(r"[0-9a-f]{64}", digest):
        raise ReaderError("目录中的分块摘要无效。")
    payload = fetch(f"{folder}/{digest}.bin", 4 * MIB if folder == "p" else 32 * MIB)
    if hashlib.sha256(payload).hexdigest() != digest:
        raise ReaderError("分块摘要校验失败。")
    return decrypt(cipher, payload, b"thesis18:payload")


def unpack(cipher, folder, digest):
    data = block(cipher, folder, digest)
    limit = 128 * MIB
    with gzip.GzipFile(fileobj=io.BytesIO(data)) as archive:
        raw = archive.read(limit + 1)
    if len(raw) > limit:
        raise ReaderError("解压内容超出预期长度。")
    return json.loads(raw)


def unlock(key):
    lock = json.loads(fetch("lock.json", MIB))
    master = decrypt(AESGCM(key), decode(lock["assistant"], 60), b"thesis18:assistant")
    cipher = AESGCM(master)
    catalog = unpack(cipher, "c", lock["catalog"])
    if "shelf" in lock:
        s = lock["shelf"]
        if len(s)>=100000:raise ReaderError("分类目录长度超限。")
        raw = base64.urlsafe_b64decode(s+"="*(-len(s)%4))
        catalog["shelf"] = json.loads(gzip.decompress(decrypt(cipher,raw,b"thesis18:shelf")))
    if "supplement53" in lock:
        # Later editions of a text (new translations, corrected OCR) replace the block named in the catalog.
        s = lock["supplement53"]
        raw = base64.urlsafe_b64decode(s+"="*(-len(s)%4))
        extra = json.loads(gzip.decompress(decrypt(cipher,raw,b"thesis18:edition53")))
        for d in catalog["docs"]:
            for v in d["versions"]:
                digest = extra.get(v.get("content"),{}).get("hash","")
                if re.fullmatch(r"[0-9a-f]{64}", digest or ""):
                    catalog["texts"][v["content"]] = digest
    return cipher, catalog


def fold(value):
    return " ".join(unicodedata.normalize("NFKC", str(value)).casefold().split())


def chapter(project, query):
    parts = project.get("thesis:v1:project", {}).get("parts", [])
    groups = {k[len(CHAPTER):]: v for k, v in project.items() if k.startswith(CHAPTER)}
    rows = {}
    for i, part in enumerate(parts, 1):
        meta = part if isinstance(part, dict) else {"title": str(part)}
        key = str(meta.get("id") or meta.get("key") or f"part{i}")
        title = meta.get("title") or meta.get("name") or meta.get("label") or key
        rows[key] = {"id": key, "title": title, "part": meta}
    for key, group in groups.items():
        rows.setdefault(key, {"id": key, "title": group.get("title") or key})
    listing = []
    for i, (key, row) in enumerate(rows.items(), 1):
        cards = groups.get(key, {}).get("cards", [])
        listing.append(dict(number=i, id=key, title=row["title"], cards=len(cards)))
    if not query:
        for entry in listing:entry["reader_url"]=WEB+"#/chapters?"+urlencode({"id":entry["id"]})
        return {"chapters": listing}
    key = query.strip()
    if key.startswith(CHAPTER):
        key = key[len(CHAPTER):]
    if key not in rows and key.isdecimal() and 1 <= int(key) <= len(listing):
        key = listing[int(key) - 1]["id"]
    if key not in rows:
        matches = [k for k, r in rows.items() if fold(key) in fold(r["title"])]
        if len(matches) != 1:
            raise ReaderError("章节不存在或有多个匹配项。请先用 --chapter 查看目录。")
        key = matches[0]
    return {**rows[key], "cards": groups.get(key, {}).get("cards", [])}


def fetch_many(cipher,folder,hashes):
    """Keep output ordered and cap speculative reads to two later blocks."""
    it=iter(hashes)
    def get(h):
        return unpack(cipher,folder,h) if folder=="t" else block(cipher,folder,h)
    with ThreadPoolExecutor(max_workers=3) as pool:
        pending=[]
        def enqueue():
            item=next(it,None)
            if item is not None:
                pending.append((item,pool.submit(get,item)))
        for _ in range(3):enqueue()
        while pending:
            h,f=pending.pop(0)
            yield h,f.result()
            enqueue()


def save_pdf(cipher, file_info, doc_id, number):
    if not file_info or file_info[1] != "application/pdf":
        raise ReaderError("该版本没有可下载的 PDF。")
    size, _, chunks = file_info
    if not (0 < size <= 128 * MIB and 1 <= len(chunks) <= 128):
        raise ReaderError("PDF 大小或分块数无效。")
    # Authenticate the complete document before creating any plaintext file.
    pdf = bytearray()
    for digest,chunk in fetch_many(cipher,"p",chunks):
        pdf.extend(chunk)
        if len(pdf) > size:
            raise ReaderError("PDF 超出目录标明的大小。")
    if len(pdf) != size or not pdf.startswith(b"%PDF-"):
        raise ReaderError("PDF 校验失败。")
    slug = re.sub(r"[^a-zA-Z0-9_-]", "_", str(doc_id))[:70] or "document"
    for i in range(10000):
        suffix = f"-{i}" if i else ""
        path = Path(f"thesis-{slug}-v{number}{suffix}.pdf")
        try:
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_BINARY", 0), 0o600)
        except FileExistsError:
            continue
        with os.fdopen(fd, "wb") as stream:
            stream.write(pdf)
        return {"name": path.name, "size": size, "sha256": hashlib.sha256(pdf).hexdigest()}
    raise ReaderError("无法创建不重名的文件。")


WEB="https://"+HOST+BASE.removesuffix("vault/")
MAGIC=b"THESIS-NOTES-23\x00"
PREFIX="thesis:v1:"


def write_new(stem,suffix,data):
    for index in range(10000):
        name=stem+("-"+str(index) if index else "")+suffix
        try:
            fd=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|getattr(os,"O_BINARY",0),0o600)
        except FileExistsError:
            continue
        try:
            with os.fdopen(fd,"wb") as f:
                f.write(data)
        except BaseException:
            Path(name).unlink(missing_ok=True)
            raise
        return {"name":name,"size":len(data),"sha256":hashlib.sha256(data).hexdigest()}
    raise ReaderError("请更换输出目录。")


def snapshot(path,key,action="read"):
    with open(path,"rb") as f:
        buf=f.read(50_000_001+len(MAGIC)+28)
    encrypted=buf.startswith(MAGIC)
    cipher=AESGCM(hmac.digest(key,b"thesis:notes:snapshot:v23","sha256"))
    raw=decrypt(cipher,buf[len(MAGIC):],MAGIC) if encrypted else buf
    if len(raw)>50_000_000:
        raise ReaderError("导出超过了工作台支持的大小。")
    loaded=json.loads(raw)
    obj=loaded.get("data") if isinstance(loaded,dict) else None
    if not isinstance(obj,dict) or loaded.get("format")!="thesis-notes-v1" or any(not k.startswith(PREFIX) for k in obj):
        raise ReaderError("文件不是工作台导出的笔记。")
    if action=="seal" and not encrypted:
        iv=os.urandom(12)
        payload=iv+cipher.encrypt(iv,raw,MAGIC)
        if decrypt(cipher,payload,MAGIC)!=raw:
            raise ReaderError("备份校验失败。")
        return write_new("thesis-notes",".sealed",MAGIC+payload)
    if action=="open" and encrypted:
        return write_new("thesis-notes-restored",".json",raw)
    if action!="read":
        raise ReaderError("文件类型与操作不一致。")
    return obj


def prepare(cat):
    extra=cat.get("reader23")
    if not extra:
        raise ReaderError("书库索引尚未更新，请稍后重试。")
    by={d["id"]:d for d in cat["docs"]}
    pub=extra["scans"]
    for key in ("1918","a298"):
        for i,edition in enumerate(pub[key]["versions"]):
            if by[key]["versions"][i].get("waiting"):
                by[key]["versions"][i]=edition
    aliases={}
    for old,new in extra["alias"].items():
        doc=by.pop(old)
        count=len(pub[new]["versions"])
        aliases[old]=(new,count)
        by[new]={**doc,"id":new,"versions":pub[new]["versions"]+doc["versions"]}
    diary=by[extra["diary"]]
    aliases["tagebuch"]=(diary["id"],len(diary["versions"]))
    diary["versions"].extend(pub["tagebuch"]["versions"])
    for d in pub.values():
        for v in d["versions"]:
            cat["texts"][v["content"]]=extra["scanBlock"]
    cat["by"]=by
    cat["aliases"]=aliases
    members={}
    for group in cat["shelf"]["groups"]:
        for k in group["m"]:
            main=aliases.get(k,(k,0))[0]
            if main not in by or main in members:
                raise ReaderError("合并后的书目索引不完整。")
            members[main]=(group,k)
    if set(members)!=set(by):
        raise ReaderError("存在缺少分组的文献。")
    cat["members"]=members
    cat["own"]={}


def resolve(cat,doc_id,number=1):
    canonical,offset=cat["aliases"].get(doc_id,(doc_id,0))
    d=cat["by"].get(canonical)
    if d is None:
        raise ReaderError("未找到该文献，请用 --search 检索。")
    if not isinstance(number,int) or not 1<=number<=len(d["versions"])-offset:
        raise ReaderError("该文献没有这一版。")
    i=number+offset
    return d,i,d["versions"][i-1]


def link(d,i,p,n=None,created=None):
    params={"v":i,"p":p}
    if created:params["created"]=created
    elif n:params["n"]=n
    return WEB+"#/doc/"+quote(d["id"],safe="")+"?"+urlencode(params)


def location(d,i,v,p):
    if not isinstance(p,int) or not v["start"]<=p<v["start"]+v["count"]:
        raise ReaderError("指定页序不在本版本范围内。")
    result={"id":d["id"],"version":i,"page":p,"reader_url":link(d,i,p)}
    scan=v.get("scan")
    asset=None
    if v.get("publicText"):
        asset=f"printbook/{p:02d}.webp"
    if scan=="ms":
        seq=v["offset"]+p
        result["scan"]=seq
        asset=f"leaves/{seq:04d}.webp"
    if scan=="plates":
        asset=f"plates/tagebuch/{p:03d}.webp"
    if scan=="score":
        stem="cover" if p==1 else ("front-"+str(p) if p<=7 else f"{p-7:03d}")
        asset="score/"+stem+".png"
    if asset:result["scan_url"]=WEB+asset
    return result


def describe(cat,d):
    row={k:d.get(k,"") for k in ("id","title","author","year","kind","level")}
    group,source=cat["members"][d["id"]]
    if source==group["m"][0]:
        for k in ("title","author","year","level","kind"):
            if group.get(k):row[k]=group[k]
    else:
        row["display"]=group.get("sections",{}).get(source) or cat["shelf"].get("names",{}).get(source) or row["title"]
        row["group"]=group["m"][0]
    row["versions"]=[]
    for i,v in enumerate(d["versions"],1):
        mime=cat["files"].get(v.get("file"),[0,""])[1]
        row["versions"].append({"version":i,"title":v.get("title",""),"start":v["start"],"count":v["count"],
             "format":mime or ("scan" if v.get("scan") or v.get("publicText") else "text"),
             "reader_url":link(d,i,v["start"])})
    return row


def listing(cat,args):
    query=fold(args.search or "")
    def hit(d):
        row=describe(cat,d)
        labels=[d.get(k,"") for k in ("id","title","author","subtitle","year","journal","publisher")]
        labels.extend(row.get(k,"")for k in ("title","display","author","year"))
        labels.extend(v.get("title","")for v in d["versions"])
        labels.extend(alias for alias,(target,_) in cat["aliases"].items()if target==d["id"])
        return any(query in fold(s) for s in labels)
    if args.all:
        docs=[describe(cat,d)for d in cat["by"].values() if not query or hit(d)]
    else:
        docs=[]
        for g in cat["shelf"]["groups"]:
            if not query and g["level"] not in ("一手","二手"):continue
            items=[resolve(cat,k)[0]for k in g["m"]]
            matches=[d for d in items if hit(d)] if query else []
            if query and not matches:continue
            row=describe(cat,items[0])
            if query:row["matches"]=[describe(cat,d)for d in matches]
            row["related"]=[]
            for child in items[1:]:
                sub=describe(cat,child)
                row["related"].append({"id":sub["id"],"title":sub.get("display",sub["title"]),
                    "versions":len(sub["versions"]),"reader_url":sub["versions"][0]["reader_url"]})
            row["related_count"]=len(row["related"])
            docs.append(row)
    return {"count":len(docs),"docs":docs}


def position(cat,card):
    d,i,v=resolve(cat,card["doc"],card.get("v",0)+1)
    z=location(d,i,v,card["p"])
    z["reader_url"]=link(d,i,card["p"],card.get("n"),card.get("created"))
    return z


def chapter_info(cat,args):
    z=chapter(cat["project"],args.chapter)
    if "cards" not in z:return z
    section=args.section
    if section and section>len(z.get("part",{}).get("sections",[])):
        raise ReaderError("该章没有这一节。")
    z["reader_url"]=WEB+"#/chapters?"+urlencode({"id":z["id"],**({"s":section} if section else {})})
    cards=[]
    for c in z["cards"]:
        if section and c.get("section")!=section:continue
        try:loc=position(cat,c)
        except ReaderError:loc={"unresolved":True}
        cards.append({**c,**loc})
    z["cards"]=cards
    z["count"]=len(cards)
    local=cat["own"].get(CHAPTER+z["id"],{})
    if local:z["local_writing"]={k:v for k,v in local.items()if k!="cards"}
    return z


def local_notes(cat,d,i):
    return cat["own"].get(PREFIX+d["id"]+":"+str(i-1),[])


def use_snapshot(cat,data):
    issues=[]
    cards=notes=0
    for k,val in data.items():
        if k.startswith(CHAPTER):
            if not isinstance(val,dict) or not isinstance(val.get("cards",[]),list):
                raise ReaderError("章节数据无效。")
            for index,c in enumerate(val.get("cards",[])):
                cards+=1
                try:position(cat,c)
                except (ReaderError,KeyError,TypeError,AttributeError):
                    issues.append({"key":k,"card":index+1})
        elif k==PREFIX+"project":
            if not isinstance(val,dict):raise ReaderError("论文目录无效。")
        elif k==PREFIX+"outline":
            continue
        elif isinstance(val,list):
            try:
                doc,num=k[len(PREFIX):].rsplit(":",1)
                d,i,v=resolve(cat,doc,int(num)+1)
            except (ValueError,ReaderError):
                issues.append({"key":k})
                continue
            for index,n in enumerate(val):
                if isinstance(n,dict) and n.get("hidden"):
                    continue
                notes+=1
                try:location(d,i,v,n["page"])
                except (ReaderError,KeyError,TypeError):
                    issues.append({"key":k,"note":index+1})
    if not issues:
        cat["own"]=data
        for k,val in data.items():
            if k.startswith(CHAPTER) or k==PREFIX+"project":
                cat["project"][k]=val
    return {"keys":len(data),"cards":cards,"notes":notes,"unresolved":issues,"valid_locations":not issues}


def document(cipher,cat,args):
    req=args.version or 1
    page_num=args.page
    if args.scan is not None:
        if args.doc!="a298" or not 1<=args.scan<=504:
            raise ReaderError("全卷扫描序号适用于 a298 的 1 至 504。")
        for j,w in enumerate(cat["by"]["a298"]["versions"],1):
            if w["offset"]<args.scan<=w["offset"]+w["count"]:
                req,page_num=j,args.scan-w["offset"]
                break
    d,i,v=resolve(cat,args.doc,req)
    out=describe(cat,d)
    out.update(version=i,versionTitle=v.get("title",""),citation=v.get("citation",""))
    if page_num is not None or not args.pdf:
        key=v["content"]
        record=unpack(cipher,"t",cat["texts"][key])[key]
        pages=record.get("pages",[])
        if args.label is not None:
            label=fold(args.label)
            found=[p for p in pages if label and label in (fold(p.get("label","")),fold(p.get("leaf","")))]
            if len(found)!=1:raise ReaderError("原件页标缺失或不唯一，请按 --page 指定页序。")
            page_num=found[0]["page"]
        if page_num is None:page_num=v["start"]
        out.update(location(d,i,v,page_num))
        p=next((p for p in pages if p["page"]==page_num),None)
        if p is None:raise ReaderError("此页缺少页记录。")
        fixed=record.get("notes",[])
        all_notes=[n for n in fixed+local_notes(cat,d,i) if not (isinstance(n,dict) and n.get("hidden"))]
        out.update(label=p.get("label",""),text=p.get("text",""),zh=p.get("zh",""),
                   notes=[{**n,"number":j,"reader_url":link(d,i,page_num,j,n.get("created"))}
                          for j,n in enumerate(all_notes,1) if n.get("page")==page_num])
        if p.get("leaf"):out["leaf"]=p["leaf"]
        if p.get("ocr"):out["ocr"]=True
        out["chapters"]=[{"chapter":name[len(CHAPTER):],"section":c.get("section"),"description":c.get("label","")}
             for name,part in cat["project"].items()if name.startswith(CHAPTER)
             for c in part.get("cards",[])if (c.get("doc"),c.get("v",0)+1,c.get("p"))==(d["id"],i,page_num)]
    if args.pdf:
        info=cat["files"].get(v.get("file"))
        out["pdf"]=save_pdf(cipher,info,d["id"],i)
    return out


def excerpt(text,q):
    value=" ".join(unicodedata.normalize("NFKC",text or "").split())
    folded=value.casefold()
    at=folded.find(q)
    if at<0:return None
    if len(folded)!=len(value):
        pos=[]
        for idx,ch in enumerate(value):
            pos.extend([idx]*len(ch.casefold()))
        start=pos[at]
        end=pos[min(len(pos)-1,at+len(q)-1)]+1 if q else start
    else:
        start,end=at,at+len(q)
    lo=max(0,start-65)
    hi=end+95
    return ("…" if lo else "")+value[lo:hi]+("…" if hi<len(value) else "")


def search_text(cipher,cat,args):
    q=fold(args.find)
    docs=[resolve(cat,args.scope)[0]] if args.scope else list(cat["by"].values())
    groups={}
    for d in docs:
        for i,v in enumerate(d["versions"],1):
            k=v["content"]
            groups.setdefault(cat["texts"][k],[]).append((d,i,v,k))
    hits=[]
    def add(d,i,v,num,field,context,index=None,created=None,**extra):
        row=location(d,i,v,num)
        row.update(title=d["title"],field=field,excerpt=context,**extra)
        if index:
            row["reader_url"]=link(d,i,num,index,created)
            row["number"]=index
        hits.append(row)
        return len(hits)>args.limit
    def results():
        return {"count":min(len(hits),args.limit),"more":len(hits)>args.limit,"hits":hits[:args.limit]}
    if args.field in ("all","notes"):
        records=unpack(cipher,"t",cat["reader23"]["notes"])
        for members in groups.values():
            for d,i,v,k in members:
                fixed=records.get(k,[])
                local=local_notes(cat,d,i)
                active=[n for n in fixed+local if not (isinstance(n,dict) and n.get("hidden"))]
                for j,n in enumerate(active,1):
                    if isinstance(n,dict):
                        num,body,quoted,precise,lang,source=(n.get(a)for a in ("page","body","quote","matched","lang","source"))
                    else:num,body,quoted,precise,lang,source=n
                    match=excerpt((body or "")+" "+(quoted or ""),q)
                    if match and add(d,i,v,num,"notes",match,j,n.get("created") if isinstance(n,dict) else None,
                                      matched=bool(precise),language=lang,source=source):
                        return results()
    if args.field=="notes":return results()
    fields=("text","zh") if args.field=="all" else (args.field,)
    # Stream a bounded window of ciphertext. Stop after the first extra hit.
    for name,block in fetch_many(cipher,"t",groups):
        for d,i,v,k in groups[name]:
            for p in block[k].get("pages",[]):
                for field in fields:
                    match=excerpt(p.get(field),q)
                    if match and add(d,i,v,p["page"],field,match,label=p.get("label",""),ocr=bool(p.get("ocr"))):
                        return results()
    return results()


def main():
    args=arguments()
    key=assistant_key()
    if args.seal_backup or args.restore_backup:
        result=snapshot(args.seal_backup or args.restore_backup,key,"seal" if args.seal_backup else "open")
    else:
        cipher,catalog=unlock(key)
        prepare(catalog)
        if args.check_backup or args.backup:
            result=use_snapshot(catalog,snapshot(args.check_backup or args.backup,key))
            if not args.check_backup and not result["valid_locations"]:
                raise ReaderError("备份中有无法定位的记录，请先执行 --check-backup。")
        if args.check_backup:pass
        elif args.chapter is not None:result=chapter_info(catalog,args)
        elif args.doc is not None:result=document(cipher,catalog,args)
        elif args.find is not None:result=search_text(cipher,catalog,args)
        else:result=listing(catalog,args)
    print(json.dumps(result,ensure_ascii=False))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    try:
        main()
    except ReaderError as exc:
        sys.exit(str(exc))
    except InvalidTag:
        sys.exit("解密认证失败。请检查独立阅读密钥或书库版本。")
    except (EOFError, KeyboardInterrupt, getpass.GetPassWarning):
        sys.exit("未能安全读取密钥或操作已取消。")
    except (OSError, http.client.HTTPException):
        sys.exit("无法连接书库或读写文件。请检查网络与目录权限。")
    except Exception:
        sys.exit("无法读取书库数据。请检查文件格式与脚本版本。")
