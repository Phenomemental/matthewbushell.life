#!/usr/bin/env python3
"""The slot language in templates/. Plain Python, no dependencies.

fill(template_text, tree, item=None, root='', extra=None) returns HTML. `tree` is the block as JSON,
with a line at "_" and children at digits 1-9.

  {{3.62}}           the line at an address, with *italic* and [words](address) made into HTML
  {{.}} {{.31}}      inside a loop, the item's own line, or a line relative to it
  {{a|b}}            the first of these that exists
  {{plain:x}}        the line with no markup, for attributes
  {{url:x}}          the line as a link address
  {{paras:x}}        the line as paragraphs: a blank line starts a new one, a line break is kept
  {{about:x}}            a watch's words after its first dash, without a closing '(Watch 29, added ...)' note
  {{first:x}}            only the first line of a line that has line breaks
  {{head:x}} {{tail:x}}  the line split at its first dash ' — ': the words before it, and the words after
  {{n}}              the loop's position, from 1
  {{#each 3.14}}     children 1 to 9 in order; depth=2 for lists nested by period, to=5 to stop early,
                     from=4 to start late
  {{#each 8.3 order=book}}  the watches of the book, in the book's own order (BOOK_ORDER, below)
  {{#refs 3.73}}     the addresses in a semicolon list, each as the item
  {{#if .1}}         shown when something is there
  {{#repeat .1}}     repeated by a number
  {{#unless 4.9}}    shown when nothing is there
  {{ladder-pct:8.79}} and its kin: the book's ladder read for the page (below)
  {{root}} and anything in `extra` (content, nav, site, path) are supplied by the generator.

Anything missing, or sealed, raises Missing, so a page that can't be filled is never written.
A sealed line is a gray envelope: a node whose 9._ is 'gray'. Every step of every walk is checked,
because the envelope's own 1 and 2 (its ciphertext and nonce) look like ordinary children.
Links may go only to https addresses, this site's own paths, mailto, and numbers to call or text. Everything else is escaped.

THE LADDER. Where each watch of the book stands is one line per watch, kept by the book's editor
(spine:wholeless-nights 7.9, mounted on the book's page at 8.79): the stage, ' — ' and a few words, and
' · N words' at the end where a draft stands. The page reads the stages and the counts whole; the words
between are working notes, read only through ladder-note, which keeps what a reader can use. Each reading is a number, or nothing when the ladder holds no stage,
so a page can show it under {{#if}} and something else under {{#unless}}.

  {{ladder-known:8.79}}  how many watches have a stage
  {{ladder-pct:8.79}}    how far to a first draft, in percent: each stage scores (written 5, written in
                         part 4, a draft or composed 3, arranged 2, scaffold 1, unwritten 0) out of 5 a watch
  {{ladder-y:8.79}} {{ladder-h:8.79}}  the heart's filled part, from the ground up, on its 390 by 340 drawing
  {{ladder-words:8.79}}  the words so far, as 33,241; nothing when no line counts any
  {{ladder-bar:8.79}}    the words so far against a book of about 80,000, in percent
  {{ladder-count:8.79}}  inside a loop, how many watches are at tone n (the loop's position): 1 written,
                         2 written in part, 3 a draft or composed, 4 arranged, 5 a scaffold or unwritten
  {{ladder-tone:8.79}}   inside {{#each 8.3 order=book}}, the tone of this watch: its line at the same
                         address with 3 turned to 7.9
  {{ladder-said:8.79>4.32}}  the same, as the line at 4.32 and the tone: the stage in the page's own words
  {{ladder-note:8.79}}   inside the same loop, where the watch stands in the editor's few words, for the
                         reader: what names an address on the beach, or the editor at work, is left out;
                         nothing when nothing is left
  {{ladder-wc:8.79}}     inside the same loop, the watch's words so far as its line has them: 3,526 words

THE TICKET. A ticket is one line in the law of the thing it is for, set by whoever holds that law
(ways:tickets 2.14 on the beach): 'ticket: 30 days · £1, £10, £50 · opens a seat — set by …'. The
book's law, function:wholeless-nights, is mounted whole on the book's page at 9, and the page reads its
ticket line from there, so the terms on the page are the terms the beach sells. Each reading is
nothing when the law holds no ticket line, so the band shows only once a ticket is set.

  {{ticket-n:9}}       how many prices the ticket offers, for {{#repeat ticket-n:9}}
  {{ticket-price:9}}   inside that repeat, the price at the loop's position, in pounds: 10
  {{ticket-days:9}}    how many days a ticket lasts

  {{at}}             inside a loop, the item's address below the loop's own, as digits: 21 for 3.21
  {{label:x}}        only that label, or the line's opening words: what a part is called
"""
import html
import re

TOKEN = re.compile(r'\{\{(.*?)\}\}', re.S)
LINK = re.compile(r'\[([^\]]+)\]\(([^)\s]+)\)')
EM = re.compile(r'\*([^*\n]+)\*')
SEALED = 'Encrypted (gray)'
BOOK_WORDS = 80000
# The book's own order, by each watch's address below spine:wholeless-nights 3. An address never changes,
# because readers' answers and the ladder hang on it; to move a watch, move its address here, and in ORDER
# in wholeless-nights.html (Phenomemental/happyseaurchin-beach), which shows the same book.
BOOK_ORDER = ('11 12 13 14 15 16 17 18 42 19 21 22 24 27 23 43 25 26 45 28 29 46 44 31 32 33 34 '
              '291 35 36 37 38 47 39').split()
BOOK_UNPLACED = ['41']  # a watch whose place is still Matthew's to set: shown last, with no number
WORD_COUNT = re.compile(r'\s*\u00b7\s*([\d,]+)\s+words\s*$')
ADDRESS = re.compile(r'\b\d\.\d+\b')
EDITOR = re.compile(r'\b(Dorylus|helper)', re.I)
LABEL = re.compile(r'^([^:.]{1,30}):\s*')
TICKET = re.compile(r'ticket-(n|price|days):([1-9](?:\.[1-9]+)?)$')
TICKET_LINE = re.compile(r'^\s*ticket:\s*(?P<days>\d+)\s+days?\s*\u00b7\s*(?P<prices>[^\u00b7]*?)\s*\u00b7', re.I)
PRICE = re.compile(r'\u00a3\s*(\d+(?:\.\d\d)?)')
LADDER = re.compile(r'ladder-(known|pct|y|h|words|bar|count|tone|said|note|wc):([1-9](?:\.[1-9]+)?)(?:>([1-9](?:\.[1-9]+)?))?$')


class Missing(Exception):
    pass


WATCH_NOTE = re.compile(r'\s*\(Watch \d+\b.*\)\s*$', re.S)


def is_sealed(node):
    return isinstance(node, dict) and isinstance(node.get('9'), dict) and node['9'].get('_') == 'gray'


def _step(node, d, where):
    if not isinstance(node, dict) or d not in node:
        return None
    child = node[d]
    if is_sealed(child):
        raise Missing('sealed line at ' + where)
    return child


def walk(tree, addr):
    """'3.62' walks 3, 6, 2: the digits after the point are one step each."""
    addr = addr.strip()
    if not re.fullmatch(r'[1-9](\.[1-9]+)?', addr):
        raise Missing('not an address: ' + addr)
    if is_sealed(tree):
        raise Missing('sealed block')
    node = tree
    for d in addr.replace('.', ''):
        node = _step(node, d, addr)
        if node is None:
            return None
    return node


def line_of(node):
    if node is None:
        return None
    if isinstance(node, str):
        return node
    if isinstance(node, dict):
        own = node.get('_')
        if is_sealed(own):
            raise Missing('sealed line')
        return own if isinstance(own, str) else None
    return None


class Ctx:
    def __init__(self, tree, item=None, n=0, root='', extra=None, path=''):
        self.tree, self.item, self.n, self.root = tree, item, n, root
        self.extra = extra if extra is not None else {}
        self.path = path  # the item's address below the loop's own, as digits: '21' for 3.21 in {{#each 3 depth=2}}

    def at(self, ref):
        ref = ref.strip()
        if ref.startswith('ladder-'):
            return ladder(ref, self)
        if ref.startswith('ticket-'):
            return ticket(ref, self)
        if ref == '.':
            return self.item
        if ref.startswith('.'):
            node = self.item
            for d in ref[1:]:
                node = _step(node, d, ref)
                if node is None:
                    return None
            return node
        return walk(self.tree, ref)

    def first(self, refs):
        for ref in refs.split('|'):
            node = self.at(ref)
            if node is not None and (line_of(node) or isinstance(node, dict)):
                return node
        return None


def url(u, root):
    u = u.strip()
    if u.startswith('/') and not u.startswith('//') and re.fullmatch(r'/[^\s"\'<>`\\]*', u):
        return root + u
    if re.fullmatch(r'https://[^\s"\'<>`\\]+', u):
        return u
    if re.fullmatch(r'mailto:[^\s"\'<>`?\\]+@[^\s"\'<>`?\\]+', u):
        return u
    if re.fullmatch(r'tel:\+?\d{3,15}|sms:\+?\d{3,15}(?:\?body=[A-Za-z]+)?', u):  # a number to tap, on Finding support
        return u
    raise Missing('link not allowed: ' + u)


def _em(escaped):
    return EM.sub(r'<em>\1</em>', escaped)


def rich(line, root=''):
    """A line may hold *italic* and [words](address). Everything else is escaped.
    Links are found in the raw line first, so an address is escaped once, not twice."""
    out, pos = [], 0
    for m in LINK.finditer(line):
        out.append(_em(html.escape(line[pos:m.start()], quote=False)))
        href = html.escape(url(m.group(2), root), quote=True)
        out.append('<a href="%s">%s</a>' % (href, _em(html.escape(m.group(1), quote=False))))
        pos = m.end()
    out.append(_em(html.escape(line[pos:], quote=False)))
    return ''.join(out)


def paras(line, root=''):
    """A poem or a letter: a blank line starts a new paragraph, and a line break inside one is kept."""
    parts = [p.strip() for p in re.split(r'\n\s*\n', line.replace('\r', '')) if p.strip()]
    return ''.join('<p>%s</p>' % rich(p, root).replace('\n', '<br>\n') for p in parts)


def plain(line):
    s = LINK.sub(lambda m: m.group(1), line)
    s = EM.sub(r'\1', s)
    return html.escape(s, quote=True)


def parse(text):
    """Into a tree of strings, slots and blocks."""
    out, stack, pos = [], [], 0
    cur = out
    for m in TOKEN.finditer(text):
        if m.start() > pos:
            cur.append(text[pos:m.start()])
        tok = m.group(1).strip()
        pos = m.end()
        if tok.startswith('#'):
            parts = tok[1:].split()
            node = {'kind': parts[0], 'ref': parts[1] if len(parts) > 1 else '',
                    'args': dict(a.split('=', 1) for a in parts[2:]), 'body': []}
            cur.append(node)
            stack.append((cur, node['kind']))
            cur = node['body']
        elif tok.startswith('/'):
            if not stack:
                raise Missing('{{%s}} closes nothing' % tok)
            cur, kind = stack.pop()
            if tok[1:].strip() != kind:
                raise Missing('{{%s}} closes {{#%s}}' % (tok, kind))
        else:
            cur.append({'kind': 'slot', 'ref': tok})
    if stack:
        raise Missing('{{#%s}} is never closed' % stack[-1][1])
    cur.append(text[pos:])
    return out


def render(nodes, ctx):
    res = []
    for node in nodes:
        if isinstance(node, str):
            res.append(node)
        elif node['kind'] == 'slot':
            res.append(slot(node['ref'], ctx))
        elif node['kind'] == 'if':
            if ctx.first(node['ref']) is not None:
                res.append(render(node['body'], ctx))
        elif node['kind'] == 'unless':
            if ctx.first(node['ref']) is None:
                res.append(render(node['body'], ctx))
        elif node['kind'] == 'each' and node['args'].get('order') == 'book':
            for n, path, it in book_watches(ctx.at(node['ref']), node['ref']):
                res.append(render(node['body'], Ctx(ctx.tree, it, n, ctx.root, ctx.extra, path)))
        elif node['kind'] == 'each':
            for i, (path, it) in enumerate(items(ctx.at(node['ref']), node['args'], node['ref'], paths=True), 1):
                res.append(render(node['body'], Ctx(ctx.tree, it, i, ctx.root, ctx.extra, path)))
        elif node['kind'] == 'refs':
            raw = line_of(ctx.at(node['ref']))
            for i, a in enumerate([x.strip() for x in (raw or '').split(';') if x.strip()], 1):
                it = walk(ctx.tree, a)
                if it is None:
                    raise Missing('refs point at nothing: ' + a)
                res.append(render(node['body'], Ctx(ctx.tree, it, i, ctx.root, ctx.extra)))
        elif node['kind'] == 'repeat':
            raw = (line_of(ctx.at(node['ref'])) or '0').strip()
            if not raw.isdigit() or int(raw) > 999:
                raise Missing('not a number at ' + node['ref'])
            for i in range(int(raw)):
                res.append(render(node['body'], Ctx(ctx.tree, ctx.item, i + 1, ctx.root, ctx.extra, ctx.path)))
        else:
            raise Missing('unknown block ' + node['kind'])
    return ''.join(res)


def items(node, args, where='', paths=False):
    """Children 1-9 in order. depth=2 gives grandchildren, for lists nested by period.
    to=5 stops at child 5, and from=4 starts at child 4. A period's own line is never printed. With paths,
    each comes with its address below the node, as digits."""
    depth, to, start = int(args.get('depth', 1)), int(args.get('to', 9)), int(args.get('from', 1))
    level = [('', node)] if node is not None else []
    for _ in range(depth):
        nxt = []
        for path, n in level:
            if isinstance(n, dict):
                for d in range(start, to + 1):
                    child = _step(n, str(d), where)
                    if child is not None:
                        nxt.append((path + str(d), child))
        level = nxt
    return level if paths else [n for _, n in level]


def book_watches(node, where=''):
    """The watches as (number, address, node), in the book's order. Beneath a watch, only an open line of
    the form 'Title \u2014 synopsis' is a watch of its own, as The Second Time is. A watch the order doesn't
    know yet still shows, after the rest; one with no place yet comes last, and its number is ''."""
    found, seen = {}, []
    for path, it in items(node, {'depth': 2}, where, paths=True):
        found[path] = it
        seen.append(path)
        for d in '123456789':
            sub = _plain_child(it, d)
            try:
                line = line_of(sub) or ''
            except Missing:
                continue
            if ' \u2014 ' in line and SEALED not in line:
                found[path + d] = sub
                seen.append(path + d)
    placed = [p for p in BOOK_ORDER if p in found]
    placed += [p for p in seen if p not in BOOK_ORDER and p not in BOOK_UNPLACED]
    out = [(i, p, found[p]) for i, p in enumerate(placed, 1)]
    return out + [('', p, found[p]) for p in BOOK_UNPLACED if p in found]


# ---- the ticket -----------------------------------------------------------------------------------

def ticket_line(node, depth=0):
    """The first line in a law that sets a ticket, walking 1 to 9 in order; a sealed part is passed by."""
    if depth > 9 or is_sealed(node):
        return None
    if isinstance(node, str):
        return node if TICKET_LINE.match(node) else None
    if not isinstance(node, dict):
        return None
    own = node.get('_')
    if isinstance(own, str) and TICKET_LINE.match(own):
        return own
    for d in '123456789':
        found = ticket_line(node.get(d), depth + 1)
        if found:
            return found
    return None


def ticket_terms(law):
    """(days, [prices in pounds]) from the law's ticket line, or None when it sets none."""
    line = ticket_line(law)
    if not line:
        return None
    m = TICKET_LINE.match(line)
    prices = PRICE.findall(m.group('prices'))
    if not prices:
        return None
    return int(m.group('days')), prices


def ticket(ref, ctx):
    m = TICKET.match(ref.strip())
    if not m:
        raise Missing('not a ticket reading: ' + ref)
    kind, at = m.group(1), m.group(2)
    terms = ticket_terms(walk(ctx.tree, at))
    if terms is None:
        return None
    days, prices = terms
    if kind == 'n':
        return str(len(prices))
    if kind == 'days':
        return str(days)
    if 1 <= ctx.n <= len(prices):
        return prices[ctx.n - 1]
    return None


# ---- the ladder -----------------------------------------------------------------------------------

def stage(line):
    """A ladder line's stage as a score from 0 to 5, and the words it counts; None when it names no stage."""
    if not isinstance(line, str) or SEALED in line:
        return None
    word, _, note = line.strip().partition(' \u2014 ')
    word = word.strip().lower()
    m = WORD_COUNT.search(note)
    words = int(m.group(1).replace(',', '')) if m else 0
    for start, score in (('written in part', 4), ('written', 5), ('draft', 3), ('composed', 3),
                         ('arranged', 2), ('scaffold', 1), ('unwritten', 0)):
        if word.startswith(start):
            return score, words
    return None


def tone(score):
    """The tally's five tones, from written (1) to still to begin (5)."""
    return {5: 1, 4: 2, 3: 3, 2: 4, 1: 5, 0: 5}[score]


def _top_split(s, sep):
    """Split at sep, but never inside brackets."""
    out, depth, cur = [], 0, ''
    for ch in s:
        depth += ch == '('
        depth -= ch == ')' and depth > 0
        if ch == sep and not depth:
            out.append(cur)
            cur = ''
        else:
            cur += ch
    out.append(cur)
    return out


def note(line):
    """Where a watch stands, for the reader: the note after the stage, with every bracket, clause or
    phrase that names an address on the beach or the editor at work left out; the words so far are read
    on their own (ladder-wc). None when the line names no stage, or nothing is left."""
    if stage(line) is None:
        return None
    _, _, rest = line.strip().partition(' \u2014 ')
    m = WORD_COUNT.search(rest)
    if m:
        rest = rest[:m.start()]
    rest = re.sub(r'\s*\([^()]*\)', lambda b: '' if ADDRESS.search(b.group(0)) or EDITOR.search(b.group(0)) else b.group(0), rest)
    clauses = []
    for clause in _top_split(rest, ';'):
        kept = [p.strip() for p in _top_split(clause, ',') if p.strip() and not ADDRESS.search(p) and not EDITOR.search(p)]
        if kept:
            clauses.append(', '.join(kept))
    said = re.sub(r'[*\[\]]', '', '; '.join(clauses)).strip(' ,;')
    return said or None


def _plain_child(node, d):
    """A child that is open: a sealed one, or none, is None, and never stops the page."""
    if not isinstance(node, dict):
        return None
    child = node.get(d)
    return None if child is None or is_sealed(child) else child


def ladder_lines(node):
    """Every stage on the ladder, period by period: (score, words) for each watch that names one, with a
    watch that stands beneath another (The Second Time) counted as its own."""
    out = []
    if not isinstance(node, dict) or is_sealed(node):
        return out
    for p in '123456789':
        period = _plain_child(node, p)
        for d in '123456789':
            watch = _plain_child(period, d)
            for one in [watch] + [_plain_child(watch, k) for k in '123456789']:
                try:
                    got = stage(line_of(one))
                except Missing:
                    got = None
                if got is not None:
                    out.append(got)
    return out


def ladder(ref, ctx):
    """A reading of the ladder, as a line: a number in words the page can print, or None."""
    m = LADDER.match(ref.strip())
    if not m:
        raise Missing('not a ladder reading: ' + ref)
    kind, addr, words_at = m.group(1), m.group(2), m.group(3)
    try:
        node = walk(ctx.tree, addr)
    except Missing:
        return None
    if kind in ('tone', 'said', 'note', 'wc'):
        if not ctx.path:
            raise Missing('%s is read inside a loop' % ref)
        try:
            line = line_of(walk(ctx.tree, addr + ctx.path))
        except Missing:
            return None
        if kind == 'note':
            return note(line)
        if kind == 'wc':
            if stage(line) is None:
                return None
            m = WORD_COUNT.search(line)
            return m.group(1) + ' words' if m else None
        got = stage(line)
        if got is None:
            return None
        if kind == 'tone':
            return str(tone(got[0]))
        if not words_at:
            raise Missing('%s names no words for the stages' % ref)
        try:
            said = line_of(walk(ctx.tree, words_at + str(tone(got[0]))))
        except Missing:
            return None
        return said
    lines = ladder_lines(node)
    if not lines:
        return None
    known = len(lines)
    share = sum(s for s, _ in lines) / (known * 5.0)
    total = sum(w for _, w in lines)
    if kind == 'known':
        return str(known)
    if kind == 'pct':
        return str(int(share * 100 + 0.5))
    h = round(340 * share, 1)
    if kind == 'h':
        return '%g' % h
    if kind == 'y':
        return '%g' % round(340 - h, 1)
    if kind == 'words':
        return '{:,}'.format(total) if total else None
    if kind == 'bar':
        return str(min(100, int(total * 100.0 / BOOK_WORDS + 0.5))) if total else None
    if kind == 'count':
        if not 1 <= ctx.n <= 5:
            raise Missing('%s is read inside a loop of the five tones' % ref)
        return str(sum(1 for s, _ in lines if tone(s) == ctx.n))
    return None


def slot(ref, ctx):
    if ref == 'n':
        return str(ctx.n)
    if ref == 'root':
        return ctx.root
    if ref == 'at':
        if not ctx.path:
            raise Missing('{{at}} is read inside a loop')
        return ctx.path
    if ref in ctx.extra:
        return ctx.extra[ref]
    if ref.startswith('plain:'):
        return plain(need(ctx, ref[6:]))
    if ref.startswith('url:'):
        return html.escape(url(need(ctx, ref[4:]), ctx.root), quote=True)
    if ref.startswith('paras:'):
        return paras(need(ctx, ref[6:]), ctx.root)
    if ref.startswith('label:'):
        line = plain(need(ctx, ref[6:])).strip()
        m = LABEL.match(line) or re.match(r'^(.{1,60}?)[:.](\s|$)', line)
        return m.group(1).strip() if m else (line if len(line) <= 60 else line[:57].rsplit(' ', 1)[0] + '\u2026')
    if ref.startswith('about:'):
        # what a watch is about, for a reader: its tail, without the working note some lines close on
        tail = need(ctx, ref[6:]).partition(' \u2014 ')[2]
        return rich(WATCH_NOTE.sub('', tail).strip(), ctx.root)
    if ref.startswith('first:'):
        return rich(need(ctx, ref[6:]).strip().split('\n')[0], ctx.root)
    if ref.startswith('head:') or ref.startswith('tail:'):
        line = need(ctx, ref[5:])
        head, dash, tail = line.partition(' — ')
        return rich(head if ref.startswith('head:') else tail, ctx.root)
    return rich(need(ctx, ref), ctx.root)


def need(ctx, ref):
    node = ctx.first(ref)
    line = line_of(node)
    if line is None:
        raise Missing('nothing at ' + ref)
    if SEALED in line:
        raise Missing('sealed words at ' + ref)
    return line


def fill(text, tree, item=None, root='', extra=None):
    """extra holds raw pieces the generator supplies: content, nav, site, path."""
    return render(parse(text), Ctx(tree, item, 0, root, extra))
