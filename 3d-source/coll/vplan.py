# prints shot cells for the flagged moves: python3 coll/vplan.py N [ids]
import json,re,sys
n=sys.argv[1]; only=sys.argv[2].split(',') if len(sys.argv)>2 else None
S=json.load(open(f'coll/sum-moves-{n}.json')); src=open(f'src/moves-{n}.js').read()
for id,s in S.items():
    if only and id not in only: continue
    if not (s['hits'] or s['db']): continue
    m=re.search(r"d\('%s',\s*\{([^\n]*)"%id,src); v=re.search(r"view:\s*(-?\d+)",m.group(1)) if m else None
    view=int(v.group(1)) if v else 90
    seen=set(); cells=[]
    for h in s['hits']+s['db']:
        cat=re.sub(r'\b[LR] ','',h.get('dir') or h['part']); cat=re.sub(r'dumbbell \d','dumbbell',cat)
        if cat in seen: continue
        seen.add(cat); at=','.join(str(x) for x in h['at'])
        cells.append(f"{id}@{h['frac']}@{view}@10@1.7@{at}@1")
        y2=100 if h["at"][0]>0 else -100
        cells.append(f"{id}@{h['frac']}@{y2}@15@1.0@{at}")
        print('#',id,h.get('dir') or h['part'],h['maxcm'],h['frac'])
        if len(seen)>=3: break
    print(';'.join(cells))
