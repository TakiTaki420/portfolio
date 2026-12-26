import requests,sys,os
from concurrent.futures import ThreadPoolExecutor as T
s=requests.Session();H={'User-Agent':'asset-fetch/1.0'}
def get(u,p):
    if os.path.exists(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    r=s.get(u,headers=H,timeout=40);r.raise_for_status();open(p,'wb').write(r.content)
def model(n):
    try:
        g=s.get(f'https://api.polyhaven.com/files/{n}',headers=H,timeout=20).json()['gltf']['1k']['gltf']
        get(g['url'],f'ph/{n}/{n}.gltf')
        for k,v in g['include'].items(): get(v['url'],f'ph/{n}/{k}')
        return n+' ok'
    except Exception as e:return n+' FAIL '+str(e)[:80]
def tex(n):
    try:
        f=s.get(f'https://api.polyhaven.com/files/{n}',headers=H,timeout=20).json()
        for a,b in (('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('AO','ao')):
            if a in f: get(f[a]['1k']['jpg']['url'],f'tex/{n}_{b}.jpg')
        return n+' ok'
    except Exception as e:return n+' FAIL '+str(e)[:80]
def hdr(n):
    try: get(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/{n}_2k.hdr',f'hdr/{n}.hdr');return n+' ok'
    except Exception as e:return n+' FAIL '+str(e)[:80]
f=dict(m=model,t=tex,h=hdr)[sys.argv[1]]
with T(12) as x:
    r=list(x.map(f,sys.argv[2:]));print(len([q for q in r if q.endswith('ok')]),'ok',[q for q in r if 'FAIL' in q])
