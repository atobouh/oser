"""Rebuild the standalone index and Obsidian folder export from the public roadmap."""
from pathlib import Path
from urllib.parse import unquote
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import posixpath
import re

ROOT = Path(__file__).resolve().parents[2]
STEM = 'systems-engineering-roadmap'
SOURCE = STEM + '.md'
INDEX = 'book-and-resource-index.md'
LANDING = 'README.md'
ANCHOR = r'<a id="(?:project-[^"]+|build-[^"]+|books)"[^>]*></a>'
LOCAL = re.compile(r'\]\(#([^)]+)\)')


def headings(body):
    return [h.replace('`', '') for h in re.findall(r'^#+ (.+)', body, re.M)]


def check(files):
    """Check exact Obsidian heading links, relative files and reachability."""
    titles = {path: headings(body) for path, body in files.items()}
    pending = [next(iter(files))]
    seen = set()
    count = 0
    while pending:
        path = pending.pop()
        if path in seen:
            continue
        seen.add(path)
        for url in re.findall(r'\]\(([^)]+)\)', files[path]):
            if url.startswith('https://'):
                continue
            name, _, title = unquote(url).partition('#')
            dest = posixpath.normpath(posixpath.join(posixpath.dirname(path), name)) if name else path
            if dest not in titles or (title and titles[dest].count(title) != 1):
                raise ValueError(f'Unresolved link in {path}: {url}')
            pending.append(dest)
            count += 1
    if len(seen) != len(files):
        raise ValueError(f'Unreachable: {set(files) - seen}')
    return count


def generate(source):
    docs, targets = {}, {}
    for section in re.split('(?=^' + ANCHOR + ')', source, flags=re.M):
        if section.startswith('# '):
            path = LANDING
        else:
            tag = section.split('"')[1]
            section = re.sub('^' + ANCHOR + r'\s*', '', section)
            if tag == 'books':
                path = INDEX
                section = section.replace('### ', '## ').replace('## Books and editions', '# Books and editions', 1)
            else:
                code = section.split(' · ')[0].split(' ', 1)[1].replace(' ', '-')
                kind, slug = tag.split('-', 1)
                if kind == 'project':
                    folder = f'{code}-{slug}'
                    path = f'{folder}/README.md'
                else:
                    path = f'{folder}/{code}-{slug}.md'
                section = re.sub(r'^#+ ', '# ', section, count=1).replace('#### ', '## ')
        body = re.sub(r'\s*---\s*$', '', section).strip() + '\n'
        if path in docs:
            raise ValueError('Duplicate output ' + path)
        docs[path] = body
        names = headings(body)
        for h in names if path in (LANDING, INDEX) else names[:1]:
            if h in targets:
                raise ValueError('Ambiguous heading ' + h)
            targets[h] = path

    def target(match, current):
        frag = match[1]
        path = targets[unquote(frag)]
        if current is None:
            dest = '' if path == INDEX else SOURCE
        else:
            dest = '' if path == current else posixpath.relpath(path, posixpath.dirname(current) or '.')
            if path not in (LANDING, INDEX) or unquote(frag) == 'Books and editions':
                return '](' + dest + ')'
        return '](' + dest + '#' + frag + ')'

    credit = next(line for line in source.splitlines() if 'https://creativecommons.org/licenses/by/4.0/' in line)
    docs[INDEX] = docs[INDEX].rstrip() + '\n\n' + credit + '\n'
    standalone = LOCAL.sub(lambda m: target(m, None), docs[INDEX])
    paths = list(docs)
    for i, path in enumerate(paths):
        body = LOCAL.sub(lambda m: target(m, path), docs[path])
        if path not in (LANDING, INDEX):
            # Avoid sending a learner from one track into an unrelated track.
            links = []
            for step, label in [(-1, 'Previous'), (1, 'Next')]:
                neighbor = paths[i + step]
                if posixpath.dirname(neighbor) == posixpath.dirname(path):
                    links.append(f'[{label} · {headings(docs[neighbor])[0]}]({posixpath.basename(neighbor)})')
            links.append(f'[Resource index](../{INDEX})')
            body += '\n' + ' · '.join(links) + '\n'
        docs[path] = body
    print('Internal links:', check({SOURCE: source}), 'single,',
          check({INDEX: standalone, SOURCE: source}), 'with standalone index,',
          check(docs), 'across', len(docs), 'ZIP entries')
    return standalone, {STEM + '/' + path: text.encode() for path, text in docs.items()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    standalone, files = generate((ROOT / SOURCE).read_text(encoding='utf8'))
    archive = ROOT / (STEM + '.zip')
    if not args.check:
        with ZipFile(archive, 'w') as z:
            for name, data in files.items():
                z.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
        (ROOT / INDEX).write_text(standalone, encoding='utf8')
    with ZipFile(archive) as z:
        if (standalone != (ROOT / INDEX).read_text(encoding='utf8')
                or z.namelist() != list(files)
                or any(z.read(name) != data for name, data in files.items())):
            raise SystemExit('Stale exports. Run npm run export in website/.')


if __name__ == '__main__':
    main()
