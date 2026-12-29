# Adds <base href> so the preview copy works from any folder.
import os,re,sys
root=sys.argv[1]
for d,_,fs in os.walk(root):
    for f in fs:
        if not f.endswith('.html'): continue
        p=os.path.join(d,f); rel=os.path.relpath(root,d)
        if rel=='.': continue
        base=rel.replace(os.sep,'/')+'/'
        s=open(p,encoding='utf-8').read()
        s=re.sub(r'<head>','<head><base href="%s">'%base,s,count=1)
        open(p,'w',encoding='utf-8').write(s)
