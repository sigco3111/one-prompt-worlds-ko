# -*- coding: utf-8 -*-
# 実ブラウザで最初から王城まで通す。置くのは自動プレイ（tools/bot.js）、
# 「建て替える」「築きあげる」・結びの紙・写真モード・記録・保存と読み込みは実マウスで押す。
# 使い方: python tools/browser/full_run.py   （画面の記録は tools/browser/out/ に出る）
import json, sys
from drv import G, GAME, OUT
GAME = GAME + '/'
g = G(1600, 900)
g.start('検証の街')
src = open(GAME + 'tools/bot.js', encoding='utf-8').read()
g.pg.add_script_tag(content='(function(){const module={exports:{}};const require=function(p){return p.indexOf("load")>=0?window.RF:{}};\n' + src + '\nwindow.BOT=module.exports;})();')
g.js('''
const Sim=RF.Sim; window.FL={};
const u0=Sim.upgradeCenter, c0=Sim.castleNext;
Sim.upgradeCenter=function(S){ if(window.REAL) return u0.call(Sim,S); FL.up=1; return false; };
Sim.castleNext=function(S){ if(window.REAL) return c0.call(Sim,S); FL.castle=1; return false; };
window.BOTRUN=function(sec){ const S=RF.App.S; if(window._bS!==S){ window._bot=BOT.makeBot(S,{mode:'smart'}); window._bS=S; window._next=2; }
  FL.up=0; FL.castle=0;
  for(let t=0;t<sec;t+=0.05){ Sim.step(S,0.05); if(S.time>=_next) _next=S.time+_bot.act(); if(FL.up||FL.castle) break; if (S.ev.length > 40) break; }
  RF.Render.cam.tth += 0.03;
  return {up:FL.up, castle:FL.castle, t:Math.round(S.time), tier:S.tier, pop:S.pop, won:S.won, goal:S.goal};
};''')
ups = 0; stages = 0; r = None; maxms = 0
for i in range(900):
    r = g.js('return BOTRUN(4)')
    g.wait(40)
    maxms = max(maxms, g.js('return RF.Render.stats.ms'))
    if r['up']:
        g.js('window.REAL=1')
        g.pg.click('#town')
        g.wait(500)
        ok = g.js('const b=document.querySelector("[data-act=upgrade]"); return b? b.className : null')
        g.shot(OUT + 'F_up%d_a.png' % ups)
        g.pg.click('[data-act=upgrade]')
        g.wait(300)
        st = g.js('const S=RF.App.S; return {upT:S.center.upT, tier:S.tier}')
        print('建て替えを押した t=%d 人口%d ボタン=%s →' % (r['t'], r['pop'], ok), st)
        g.js('window.REAL=0')
        g.cancel()
        ups += 1
    if r['castle']:
        g.js('window.REAL=1')
        c = g.js('const b=RF.App.S.blds.find(b=>b.type==="castle"); return [b.x,b.y,b.size,b.lvl]')
        g.look(c[0] + c[2] // 2, c[1] + c[2] // 2, 1.8, 0.9 + stages * 1.7)
        g.wait(500)
        px, py = g.tile(c[0] + c[2] // 2, c[1] + c[2] // 2)
        g.pg.mouse.move(px, py - 25)
        g.pg.mouse.click(px, py - 25)
        g.wait(400)
        sel = g.js('const b=RF.Sim.byId(RF.App.S, RF.App.sel); return b?b.type:null')
        g.shot(OUT + 'F_castle%d_a.png' % stages)
        g.pg.click('[data-act=castle]')
        g.wait(300)
        st = g.js('const b=RF.App.S.blds.find(b=>b.type==="castle"); return {upT:b.upT,lvl:b.lvl}')
        print('築きあげるを押した t=%d 選んだもの=%s →' % (r['t'], sel), st)
        g.js('window.REAL=0')
        g.cancel()
        stages += 1
    if r['won']:
        break
print('結果', json.dumps(r), 'こまの最大描画時間(ms)', round(maxms, 1))
# 結びの紙（花火のあと）
g.wait(7500)
print('結びの紙', g.js('const e=document.querySelector(".end"); return e? e.innerText.slice(0,80) : null'))
g.shot(OUT + 'F_end.png')
g.pg.click('[data-m=endPhoto]')
g.wait(600)
print('写真モード', g.js('return [RF.App.photo, document.getElementById("hud").className, !document.getElementById("photobar").classList.contains("hidden")]'))
g.pg.click('[data-m="pt:0.6"]'); g.wait(900); g.shot(OUT + 'F_photo_dusk.png')
g.pg.click('[data-m="pt:0.8"]'); g.wait(900)
# 写真モードは「ゆっくり回す」が入った状態で始まる。押すと止まり、もう一度押すと回る
th0 = g.js('return RF.Render.cam.th'); g.wait(2000); th1 = g.js('return RF.Render.cam.th')
g.pg.click('[data-m=orbit]'); g.wait(600)
th2 = g.js('return RF.Render.cam.th'); g.wait(2000); th3 = g.js('return RF.Render.cam.th')
g.pg.click('[data-m=orbit]'); g.wait(300)
print('ゆっくり回す：入（2秒で %.3f）／切（2秒で %.3f）' % (th1 - th0, th3 - th2))
g.shot(OUT + 'F_photo_night.png')
g.pg.click('[data-m="pt:null"]')
g.pg.keyboard.press('p'); g.wait(400)
print('写真モード終了', g.js('return [RF.App.photo, RF.Render.forceT]'))
# 記録・遊びかた・メニュー
g.pg.click('#bBook'); g.wait(400); g.shot(OUT + 'F_book.png')
print('記録', g.js('return document.querySelector(".sheet h2").innerText'))
g.pg.click('[data-m=close]'); g.wait(200)
g.pg.click('#bMenu'); g.wait(300); g.shot(OUT + 'F_menu.png')
g.pg.click('[data-m=help]'); g.wait(300); g.shot(OUT + 'F_help.png')
g.pg.click('[data-m=close]'); g.wait(200)
g.pg.keyboard.press('Escape'); g.wait(300)
print('Escでメニュー', g.js('return RF.UI.modalOpen()'))
before = g.state()
g.pg.click('[data-m=save]'); g.wait(300)
g.pg.reload(); g.wait(1200)
print('題字のつづきから', g.js('const b=document.querySelector("[data-m=continue]"); return b?b.innerText:null'))
g.shot(OUT + 'F_title_continue.png')
g.pg.click('[data-m=continue]'); g.wait(900)
after = g.state()
print('保存→読み込み', {k: (before[k], after[k]) for k in ('tier', 'pop', 'gold', 'blds', 'goal')})
g.shot(OUT + 'F_reloaded.png')
g.close()
