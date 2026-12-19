import pathlib
d=pathlib.Path(__file__).parent
t=(d/'template.html').read_text()
core=(d/'core.js').read_text().replace('if (typeof module !== "undefined") module.exports = CORE;','')
us=(d/'events-us.js').read_text().replace('if (typeof module !== "undefined") module.exports = US_EVENTS_FN;','')
assert '</script>' not in us and 'module.exports' not in us
out=t.replace('/*CORE*/',us+'\n'+core).replace('/*UI*/',(d/'ui.js').read_text())
assert '</script>' not in core
(d/'index.html').write_text(out); print(len(out))
