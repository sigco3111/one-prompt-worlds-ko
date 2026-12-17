from check import *
with sync_playwright() as p:
 with p.chromium.launch(channel='chrome') as b:
    page=setup(b,'index')
    page.evaluate('()=>{paused=true}')
    def screen(seq,name):
        page.evaluate('()=>{'+seq+';render(.1);paused=true}')
        snap(page,name+'.png')
    screen('','title')
    screen('start();for(let i=0;i<45;i++)tick()','intro0')
    screen('for(let i=0;i<77;i++)tick()','intro1')
    screen('initRound();for(let i=0;i<42;i++)tick()','round')
    screen('for(let i=0;i<33;i++)tick()','battle')
    screen('start(3);for(let i=0;i<15;i++)tick()','practice')
    screen('for(let i=0;i<29;i++){tick();cameraWork(1/60)}','windup')
    screen('for(let i=0;i<7;i++){tick();cameraWork(1/60)}keys.add("Space");for(let i=0;i<6;i++){tick();cameraWork(1/60)}','parry')
    print(page.evaluate('[screenState,match.tick,match.stop,match.fighters.map(f=>[f.act,f.u]),game.renderer.info.render]'))
    screen('keys.clear();edges.add("KeyK");for(let i=0;i<46;i++){tick();cameraWork(1/60)}','counter')
    screen('for(let i=0;i<45;i++)tick();match.outcome={win:0,reason:"K.O."};score[0]=1;finish();for(let i=0;i<178;i++)tick()','win')
    screen('title();start();match.outcome={win:1,reason:"RING OUT"};score[1]=1;finish();for(let i=0;i<178;i++)tick()','loss')
