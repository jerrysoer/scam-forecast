import re,html,sys
s=open(sys.argv[1],errors='ignore').read()
s=re.sub(r'(?is)<(script|style|nav|footer|header|svg|noscript)[^>]*>.*?</\1>','',s)
t=html.unescape(re.sub(r'<[^>]+>','\n',s)).replace('\\r\\n',' ')
ls=[l.strip() for l in t.split('\n')]; ls=[l for l in ls if len(l)>60]
pat=re.compile(sys.argv[2],re.I) if len(sys.argv)>2 else None
out=[l for l in ls if (pat.search(l) if pat else True)]
seen=set()
for l in out[:int(sys.argv[3]) if len(sys.argv)>3 else 40]:
    if l not in seen: seen.add(l); print('-',l[:600])
