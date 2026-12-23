"""Build a local reference for the IDE. Only documentation is read from packages."""
import base64
import concurrent.futures
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / "node_modules/.cache/oser-man"
SOURCES = json.loads((HERE / "sources.json").read_text())
RELEASE = "6.21"
OUT = ROOT / "dist/_astro/oser-man-6-21-r3.js"

# In addition to Linux man-pages, include selected package manuals from the roadmap.
LINKED = set(re.findall(
    r'https://man7\.org/linux/man-pages/man[4578]/([\w.+-]+\.[4578])\.html',
    (ROOT / "dist/lab.json").read_text(),
))
LINKED.update({
    "SSL_set1_host.3ssl", "SSL_CTX_set_verify.3ssl",
    "ossl-guide-tls-client-block.7ssl", "cmake-buildsystem.7",
})


def download(package):
    url, digest = SOURCES[package]
    suffix = next((s for s in (".tar.xz", ".deb") if url.endswith(s)), "")
    path = CACHE / (package + suffix)
    if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        data = subprocess.check_output(["curl", "-fsSL", "--retry", "2", "--max-time", "90", url])
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Unexpected contents for {package}")
        path.write_bytes(data)
    return path


def archive(package):
    path = download(package)
    if path.suffix != ".deb":
        return tarfile.open(path)
    # Unpack documentation without installing or executing any package.
    data = subprocess.check_output(["ar", "p", path, "data.tar.xz"])
    return tarfile.open(fileobj=io.BytesIO(data))


def collect():
    sources, aliases, credits = {}, {}, {}
    with archive("linux") as tar:
        for member in tar:
            if not member.isfile():
                continue
            name = Path(member.name)
            if name.parent.name == "LICENSES":
                credits[name.stem] = tar.extractfile(member).read().decode()
            elif re.fullmatch(r"man[1234578][a-z]*", name.parent.name):
                raw = tar.extractfile(member).read()
                if raw.startswith(b".so "):
                    aliases[name.name] = Path(raw.decode().split()[1]).name
                else:
                    sources[name.name] = raw
    # This alias points outside Linux man-pages to a separate groff package.
    aliases.pop("man.7", None)
    # The newer Linux manual split termios(3) across several entries.
    with archive("legacy") as tar:
        sources["termios.3"] = tar.extractfile("man-pages-6.15/man/man3/termios.3").read()
    with archive("posix") as tar:
        base = "man-pages-posix-2017/"
        credits["POSIX"] = tar.extractfile(base + "POSIX-COPYRIGHT").read().decode()
        for page in ("pthread_cond_timedwait.3p", "pthread_rwlock_rdlock.3p"):
            sources[page] = tar.extractfile(base + "man3p/" + page).read()
    aliases["pthread_cond_wait.3p"] = "pthread_cond_timedwait.3p"
    sources["kqueue.2"] = download("kqueue.2").read_bytes()
    aliases["kevent.2"] = "kqueue.2"
    credits["Apple XNU"] = download("APPLE_LICENSE").read_text()

    for package, (url, _) in SOURCES.items():
        if not url.endswith(".deb"):
            continue
        with archive(package) as tar:
            for member in tar:
                name = Path(member.name)
                if name == Path("usr/share/doc") / package / "copyright" and member.isfile():
                    credits[package] = tar.extractfile(member).read().decode(errors="replace")
                if name.parent.parent != Path("usr/share/man") or name.suffix != ".gz":
                    continue
                if not (name.stem.endswith(".1") or name.stem in LINKED or package == "liburing-dev"):
                    continue
                if member.issym() or member.islnk():
                    aliases[name.stem] = Path(member.linkname).stem
                elif member.isfile():
                    sources[name.stem] = gzip.decompress(tar.extractfile(member).read())
    aliases["awk.1"] = "gawk.1"
    return sources, aliases, credits


def format_page(pair):
    key, raw = pair
    # Use mandoc's terminal layout. Strip overstrikes, leaving UTF-8 plain
    # text for CodeMirror. The browser never interprets markup from a page.
    result = subprocess.run(
        ["mandoc", "-Tutf8", "-Owidth=78"], input=raw, capture_output=True,
        env={**os.environ, "LC_ALL": "en_US.UTF-8"},
    )
    text = re.sub(".\x08", "", result.stdout.decode()).strip()
    if not text or result.returncode >= 4:
        raise ValueError(f"Cannot format {key}: {result.stderr[:200]!r}")
    release = "6.15" if key == "termios.3" else RELEASE
    text = text.replace("Linux man-pages (unreleased)", "Linux man-pages " + release)
    text = text.replace("\u00a0", " ").replace("\u00ad", "")
    # Preserve the authors and notices from the source comments. Full
    # licenses and Debian package copyright files are available via :Man credits.
    comments = re.split(r"^\.(?:TH|Dd) ", raw.decode(errors="replace"), maxsplit=1, flags=re.M)[0]
    if "SPDX-License-Identifier:" in comments or key == "kqueue.2":
        notice = "\n".join(line[3:].lstrip() for line in comments.splitlines()
                            if line.startswith('.\\"') and line[3:].strip())
        text += "\n\nCREDITS\n" + notice
    return key, text + "\n"


def build():
    sources, aliases, credits = collect()
    pages = {}
    for key in sorted(sources.keys() | aliases.keys()):
        target = key
        seen = set()
        while target in aliases:
            if target in seen:
                raise ValueError("Circular link: " + key)
            seen.add(target)
            target = aliases[target]
        if target not in sources:
            raise ValueError(f"Missing manual page for {key}: {target}")
        pages[key] = target
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        texts = dict(pool.map(format_page, [(k, sources[k]) for k in sorted(set(pages.values()))]))
    notices = ["Linux man-pages " + RELEASE + " and Debian command manuals", "SOURCES"]
    notices += [f"{name}\n{url}" for name, (url, _) in SOURCES.items()]
    notices += [f"{name}\n{text}" for name, text in sorted(credits.items())]
    texts["credits"] = "\n\n".join(notices)
    data = json.dumps([pages, texts], ensure_ascii=False, separators=(",", ":")).encode()
    packed = gzip.compress(data, compresslevel=9, mtime=0)
    print(f"{len(pages)} names, {len(texts)-1} pages, {len(packed):,} bytes compressed")
    return b'export default "' + base64.b64encode(packed) + b'";\n'


if __name__ == "__main__":
    CACHE.mkdir(parents=True, exist_ok=True)
    fingerprint = hashlib.sha256(
        Path(__file__).read_bytes() + (HERE / "sources.json").read_bytes()
        + json.dumps(sorted(LINKED)).encode()
    ).hexdigest()
    cached = CACHE / (fingerprint + ".js")
    if not cached.exists():
        cached.write_bytes(build())
    OUT.parent.mkdir(exist_ok=True, parents=True)
    OUT.write_bytes(cached.read_bytes())
    print(f"{OUT.name}  {OUT.stat().st_size:,} bytes")
