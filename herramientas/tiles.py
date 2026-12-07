import math, os, concurrent.futures as cf, urllib.request, sys
def xy(lon,lat,z):
    n=2**z; x=int((lon+180)/360*n); r=math.radians(lat); y=int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n); return x,y
REG={3:[(-12,60,15,47)],4:[(-12,60,15,47)],5:[(-12,60,15,47)],6:[(6,56,18,45)],7:[(10,50,21,43)],8:[(29.5,38,27.5,34.6),(20,36.5,34.0,41.6),(12,16,36.8,42)]}
jobs=[]
for z,regs in REG.items():
  for (w,e,s,n) in regs:
    x0,y0=xy(w,n,z); x1,y1=xy(e,s,z)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            if (z,x,y) not in jobs: jobs.append((z,x,y))
print('tiles',len(jobs),{z:sum(1 for j in jobs if j[0]==z) for z in REG})
if len(sys.argv)>1:
    def get(j):
        z,x,y=j; p=f'tiles/{z}/{x}/{y}.jpeg'
        if os.path.exists(p): return 0
        os.makedirs(os.path.dirname(p),exist_ok=True)
        u=f'https://raw.githubusercontent.com/freetiler/nasa-bluemarble/main/tiles/{z}/{x}/{y}.jpeg'
        for t in range(3):
            try: open(p,'wb').write(urllib.request.urlopen(u,timeout=30).read()); return 1
            except Exception as ex: err=ex
        print('fallo',j,err); return 0
    with cf.ThreadPoolExecutor(16) as ex: print('descargados',sum(ex.map(get,jobs)))
