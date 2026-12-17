from check import *
# Chromeの連続描画を等倍で並べ、縫い目・姿勢・足裏の確認に使う。
def board(tab, samples, cols, name):
    tab.evaluate("""([cols,rows])=>{
      play(false);const c=window.sheet=document.createElement('canvas');
      c.width=surface.width*cols;c.height=surface.height*rows
    }""",[cols,len(samples)//cols])
    for j,v in enumerate(samples):
        pose(tab,*v)
        tab.evaluate("""([j,n])=>{paint();sheet.getContext('2d').drawImage(surface,(j%n)*surface.width,Math.floor(j/n)*surface.height)}""",[j,cols])
    import base64
    data=tab.evaluate("sheet.toDataURL('image/jpeg',.91).split(',')[1]")
    (base/'shots'/name).write_bytes(base64.b64decode(data))
if __name__=='__main__':
 with sync_playwright() as p:
    with p.chromium.launch(channel='chrome') as b:
        tab=setup(b,width=440,height=330)
        board(tab,[[i,a,0,'idle',28,1.055] for i in range(2) for a in [0,.76,-1.57,3.14]],4,'turn.jpg')
        board(tab,[[i,a,1,'idle',28,1.31] for i in range(2) for a in [0,.76,-1.57,3.14]],4,'heads.jpg')
        for i in range(2):
            seq=[]
            for act in ['cut','drop','kick','thrust','sun']:
                m=tab.evaluate("([i,a])=>MOVES[i][a]",[i,act])
                b1=m['beat']
                for u in [b1-m['live']-2,b1-3,b1,b1+5,m['end']-8]:
                    seq.append([i,1.44 if i else -1.44,0,act,u,1.39])
            board(tab,seq,5,'movement'+str(i)+'.jpg')
