"""検証用。Chrome の空プロファイルで、保存内容と手の予告から手を選ぶ。
入力はクリックだけ。出力画像とログは引数で指定した検証用ディレクトリにまとめる。"""
from pathlib import Path
import sys
import os
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
os.chdir(out)
saved = "JSON.parse(localStorage.getItem('opw35-trip-1'))"
plan = """() => {
  const s="""+saved+""", a=Rail.legs[s.stage];
  let best=-Infinity, choice;
  for(let i=0;i<45;i++)for(const horn of [true,false]){
    const r=Rail.inspect(s,i,horn);
    if(!r||!horn&&!s.left)continue;
    let score=r.km+5*r.extra+Number(horn)*8+r.mail*40+(r.make===5?5:r.make?13:0)+r.thaw.length*.7;
    for(const k of r.hits)for(let j=k-9;j>=0;j-=9)if(s.cells[j]===7)score+=4+(s.km>=a.goal?20:0);
    if(r.make&&i%9>0&&i%9<8)score++;
    if(score>best){best=score;choice=[i,horn]}
  }
  return choice;
}"""


def click(name):
    page.locator(f'[data-do="{name}"]').first.click()


def snap(name):
    page.wait_for_timeout(250)
    page.screenshot(path=f"{name}.png")


def read():
    return page.evaluate(saved)


with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.goto(url)
    print(browser.version, flush=True)
    click("new")
    click("paint")
    page.locator("#name").fill("わたしの旅")
    page.locator(".swatch").nth(1).click()
    click("confirm")
    assert read()["paint"] == 1
    click("menu")
    click("title")
    click("continue")
    assert read()["name"] == "わたしの旅"
    misses = 0
    for _ in range(900):
        assert not errors, errors
        s = read()
        stage = s["stage"] + 1
        if s["mode"] == "end":
            page.wait_for_selector(".finalCard")
            snap("end")
            print("完走", s["actions"], s["total"], flush=True)
            click("map")
            snap("map")
            click("visit")
            click("next")
            page.wait_for_timeout(3400)
            snap("window")
            page.mouse.move(1190, 670)
            click("view")
            assert s == read()
            click("title")
            click("new")
            click("start")
            assert read()["actions"] == 0
            print("新しい旅 OK", errors, flush=True)
            break
        if s["mode"] == "station":
            page.wait_for_selector(".choice")
            print(stage, s["km"], s["left"], s["cars"], s["tries"], flush=True)
            if stage in [1, 5, 9, 13, 17]:
                snap(f"station{stage}")
            if stage == 2:
                page.reload()
                click("continue")
                assert s == read()
            if stage == 5:
                page.locator('[data-do="take"]').nth(1).click()
            else:
                click("take")
            if page.locator('[data-do="swap"]').count():
                if stage == 3:
                    snap("replace")
                click("swap")
            if stage == 5:
                click("garage")
                click("reserve")
                click("add")
                assert len(read()["cars"]) == 3
            if stage == 10:
                click("unit")
                click("swap")
            if stage in [1, 5, 9, 13, 17]:
                snap(f"ready{stage}")
            click("depart")
        elif s["mode"] == "fail":
            page.wait_for_selector(".fail")
            snap("retry")
            click("retry")
        else:
            page.wait_for_selector("#board")
            if not s["used"]:
                snap(f"leg{stage}")
            if stage == 4 and s["used"] == 2:
                page.reload()
                click("continue")
                assert s == read()
            i, horn = page.evaluate(plan)
            if horn and page.locator("#horn").get_attribute("aria-pressed") != "true":
                click("horn")
                if page.locator("#horn").get_attribute("aria-pressed") != "true":
                    page.wait_for_timeout(250)
                    continue
            page.mouse.click(392 + (i % 9)*62, 423 + (i // 9)*62)
            if read()["actions"] == s["actions"]:
                misses += 1
                assert misses < 6, s
            else:
                misses = 0
            page.wait_for_timeout(425)
    else:
        raise RuntimeError("走行回数の上限を超えました")
    browser.close()
