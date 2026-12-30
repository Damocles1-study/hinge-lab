"""合页 W1 · Python 3.8+ 标准库。单向输入，不读写文件，无网络。"""
import re
import sys
from itertools import combinations, product

def ticket(g,p,e,l,i,n):
    a=f'{g}{p}{e}{l}{i}'
    return f'H1-{a}-{n:03}-{int(a+str(n).zfill(3))%97:02}'

def unpack(code):
    if len(code)>30:
        raise ValueError
    code=code.strip().upper()
    m=re.fullmatch(r'H1-([012])([012])([01])([012])([012])-([0-9]{3})-[0-9]{2}',code)
    if not m:
        raise ValueError
    job=tuple(map(int,m.groups()))
    if job[-1]>100 or ticket(*job)!=code:
        raise ValueError
    return job

def check(code):
    g,p,e,l,i,n=unpack(code)
    edges={'SA':2,'SB':3,'AX':1,'BX':1,'XC':1,'XD':2,'CT':2,'DT':2}
    if g==1:
        edges['AC']=5
    if p==1:
        edges={k:v for k,v in edges.items() if 'X' not in k}
    if p==2:
        del edges['AX']
    # 松弛求最早时间，枚举删点集与两岸，独立于网页的路径装填。
    def distance(drop):
        cost={'S':0}
        for _ in range(6):
            for (a,b),t in edges.items():
                if a in cost and b not in drop:
                    cost[b]=min(cost.get(b,999),cost[a]+t)
        return cost.get('T')
    length=distance('')
    arrival=length+7-e*2 if length is not None else 'X'
    land=[set(x) for m in range(6) for x in combinations('ABXCD',m)]
    vertices=next(len(x) for x in land if distance(x) is None)
    cuts=[[k for k in edges if k[0] in x|{'S'} and k[1] not in x] for x in land]
    roads=min(map(len,cuts))
    flow=min(sum(2 if g==2 and k in ('SA','AX','XC','CT') else 1 for k in cut) for cut in cuts)
    scores=[15,50,(61,38,26)[l],94,47,(43,55,34)[l],51,70]
    miss=''.join(str(j) for j in (2,4,6,8) if scores[j-1]<n) or '0'
    block=''.join(str(j) for j in (1,3,5,7) if scores[j-1]>=n) or '0'
    return f'W1-{ticket(g,p,e,l,i,n)[3:]}/{roads}/{vertices}/{flow}/{arrival}/{miss}/{block}'

def batch():
    for g,p,e,l,i,n in product(range(3),range(3),range(2),range(3),range(3),range(101)):
        yield check(ticket(g,p,e,l,i,n))

if __name__=='__main__':
    if sys.argv[1:]==['--sweep']:
        for row in batch():
            print(row)
    else:
        try:
            code=sys.argv[1] if len(sys.argv)==2 else input('H1 > ')
            print(check(code))
        except (EOFError,ValueError):
            print('只接受当前版 H1 短码。',file=sys.stderr)
            sys.exit(2)
