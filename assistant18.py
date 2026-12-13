#!/usr/bin/env python3
"""Read the thesis library with Python 3 and cryptography. No browser or JS needed.

    python assistant18.py --list
    python assistant18.py --search "Busoni"
    python assistant18.py --chapter
    python assistant18.py --chapter part3
    python assistant18.py --doc knyt --version 1 --page 3
    python assistant18.py --doc 1917 --pdf

Use THESIS_READER_KEY via a secret manager, or enter the separate assistant key
at the hidden terminal prompt. Never put the key in a URL, command argument,
chat, transcript or script. Only --pdf writes a file, in the current directory.
"""

import argparse
import base64
import getpass
import gzip
import hashlib
import http.client
import io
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
    modes.add_argument("--search", metavar="TITLE", help="按题名检索")
    modes.add_argument("--chapter", nargs="?", const="", metavar="CHAPTER",
                       help="列出论文目录，或按 part3、序号或标题查看章节卡片")
    modes.add_argument("--doc", metavar="ID", help="读取指定文献，默认第一版首页")
    p.add_argument("--all", action="store_true", help="同时显示原有选文、线索和附件记录")
    p.add_argument("--version", type=int, metavar="N", help="版本序号，从 1 开始")
    p.add_argument("--page", type=int, metavar="N", help="实际页码，见书目中的 start 和 count")
    p.add_argument("--pdf", action="store_true", help="另存该版本完整 PDF，不覆盖已有文件")
    args = p.parse_args()
    if not args.doc and (args.version is not None or args.page is not None or args.pdf):
        p.error("doc")
    if args.version is not None and args.version < 1:
        p.error("version")
    if args.search is not None and not args.search.strip():
        p.error("title")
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
    if len(value) != 43:
        raise ReaderError("需要 43 字符的独立 AI 阅读密钥。")
    return decode(value, 32)


def fetch(path, limit):
    if not re.fullmatch(r"(?:lock\.json|[ctp]/[0-9a-f]{64}\.bin)", path):
        raise ReaderError("资源路径无效。")
    # HTTPSConnection verifies the host certificate and never follows redirects.
    conn = http.client.HTTPSConnection(HOST, timeout=45)
    try:
        conn.request("GET", BASE + path, headers={"Accept-Encoding": "identity"})
        response = conn.getresponse()
        if response.status != 200:
            raise ReaderError(f"书库返回 HTTP {response.status}。已停止读取。")
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ReaderError("书库响应超出预期长度。")
        return data
    finally:
        conn.close()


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
    lock = json.loads(fetch("lock.json", 64 * 1024))
    master = decrypt(AESGCM(key), decode(lock["assistant"], 60), b"thesis18:assistant")
    cipher = AESGCM(master)
    catalog = unpack(cipher, "c", lock["catalog"])
    if "shelf" in lock:
        s = lock["shelf"]
        assert len(s) < 100000
        raw = base64.urlsafe_b64decode(s+"="*(-len(s)%4))
        catalog["shelf"] = json.loads(gzip.decompress(decrypt(cipher,raw,b"thesis18:shelf")))
    return cipher, catalog


def fold(value):
    return " ".join(unicodedata.normalize("NFKC", str(value)).casefold().split())


def describe(doc):
    row = {field: doc.get(field, "") for field in ("id", "title", "author", "year")}
    row["versions"] = [
        dict(version=i, **{k: v[k] for k in ("title", "start", "count") if k in v})
        for i, v in enumerate(doc["versions"], 1)
    ]
    return row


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


def save_pdf(cipher, file_info, doc_id, number):
    if not file_info or file_info[1] != "application/pdf":
        raise ReaderError("该版本没有可下载的 PDF。")
    size, _, chunks = file_info
    if not (0 < size <= 128 * MIB and 1 <= len(chunks) <= 128):
        raise ReaderError("PDF 大小或分块数无效。")
    # Authenticate the complete document before creating any plaintext file.
    pdf = bytearray()
    for digest in chunks:
        pdf.extend(block(cipher, "p", digest))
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


def document(cipher, catalog, args):
    doc = next((d for d in catalog["docs"] if str(d["id"]) == args.doc), None)
    if doc is None:
        raise ReaderError("未找到该文献 ID。请先用 --search 检索题名。")
    number = args.version or 1
    if number > len(doc["versions"]):
        raise ReaderError("该版本不存在。请先查阅书目。")
    version = doc["versions"][number - 1]
    out = describe(doc)
    out.update(version=number, versionTitle=version.get("title", ""))
    if args.page is not None or not args.pdf:
        key = version["content"]
        record = unpack(cipher, "t", catalog["texts"][key])[key]
        pages = record.get("pages") or []
        if not pages:
            raise ReaderError("该版本没有可读取的文本页。")
        target = args.page if args.page is not None else pages[0]["page"]
        page = next((p for p in pages if str(p["page"]) == str(target)), None)
        if page is None:
            raise ReaderError("指定页码不存在。请核对版本与起始页码。")
        out.update(page=page["page"], text=page.get("text") or "", zh=page.get("zh") or "",
                   notes=[n for n in record.get("notes", []) if str(n.get("page")) == str(target)])
    if args.pdf:
        info = catalog["files"].get(version.get("file"))
        out["pdf"] = save_pdf(cipher, info, doc["id"], number)
    return out


def main():
    args = arguments()
    cipher, catalog = unlock(assistant_key())
    if args.chapter is not None:
        result = chapter(catalog["project"], args.chapter)
    elif args.doc is not None:
        result = document(cipher, catalog, args)
    else:
        query = fold(args.search or "")
        all_docs = catalog["docs"]
        by_id = {d["id"]:d for d in all_docs}
        if args.all or "shelf" not in catalog:
            docs = [describe(d) for d in all_docs if query in fold(d["title"])]
        else:
            docs = []
            for group in catalog["shelf"]["groups"]:
                if not query and group["level"] not in ("一手","二手"):
                    continue
                items = [by_id[k] for k in group["m"]]
                title = group.get("title",items[0]["title"])
                if query and not any(query in fold(x["title"]) for x in items) and query not in fold(title):
                    continue
                row = describe(items[0])
                for k in ("title", "level", "kind", "author", "year"):
                    if group.get(k): row[k] = group[k]
                row["related_count"] = len(items)-1
                row["related"] = [{"id":x["id"],"title":x["title"]} for x in items[1:] if x["level"]!="工作区" or query and query in fold(x["title"])]
                docs.append(row)
        result = {"count": len(docs), "docs": docs}
    print(json.dumps(result, ensure_ascii=False))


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
