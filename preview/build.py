import pathlib
d=pathlib.Path(__file__).parent
t=(d/'template.html').read_text()
core=(d/'core.js').read_text().replace('if (typeof module !== "undefined") module.exports = CORE;','')
out=t.replace('/*CORE*/',core).replace('/*UI*/',(d/'ui.js').read_text())
assert '</script>' not in core
(d/'index.html').write_text(out); print(len(out))
