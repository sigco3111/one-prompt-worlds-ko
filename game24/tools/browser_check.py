"""ローカルHTTPで実際のボタンを操作する通し検証。Python Playwright・Chrome・Pillowを使用。"""
import argparse
import io
import json
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1]
SAVE = "realmforge-world-24.v1"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def play(page, gallery=False):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda response: errors.append(str(response.status) + " " + response.url) if response.status >= 400 else None)
    page.set_default_timeout(6000)
    page.emulate_media(reduced_motion="reduce")

    def read():
        return json.loads(page.evaluate("(key) => localStorage.getItem(key)", SAVE))

    def btn(action, key=None):
        root = page.locator("dialog") if page.locator("dialog").is_visible() else page.locator("body")
        css = '[data-act="' + action + '"]' + ('[data-k="' + key + '"]' if key else "")
        return root.locator(css).first

    def click(action, key=None):
        btn(action, key).click()

    def dismiss():
        if page.locator("dialog").is_visible():
            page.keyboard.press("Escape")

    def frame():
        return Image.open(io.BytesIO(page.screenshot(animations="disabled"))).convert("RGB")

    def reset():
        dismiss()
        click("menu")
        click("restart")
        click("newgame")
        assert read()["turn"] == 0 and read()["stage"] == 0

    def partner(i):
        page.locator("#partner").select_option(str(i))

    # この部分は保存状態を計画に使わず、固定手順で通常のUIを往復する。
    assert page.title() == "REALMFORGE II — WORLD"
    assert page.locator(".map-node").count() == 5
    page.locator('[data-city="1"]').focus()
    page.keyboard.press("Enter")
    assert "ヴァルデン" in page.locator(".lord-heading").inner_text()
    click("city")
    assert "ヴァルデン" in page.locator("#viewTitle").inner_text()
    click("map")
    click("layer", "power")
    click("layer", "trade")
    page.locator('[data-city="0"]').click()
    click("order")
    assert page.locator("#partner").input_value() == "1"
    click("deal")
    assert read()["cities"][0]["gold"] > 85
    dismiss()
    click("build")
    click("erect", "loom")
    click("inspectnew")
    city = frame()
    click("map")
    click("next")
    saved = read()
    page.reload()
    assert saved == read()
    click("trade")
    partner(1)
    click("good", "iron")
    click("direction", "buy")
    click("route")
    assert len(read()["routes"]) == 1
    click("next")
    assert read()["routes"][0]["remaining"] == 5
    click("cancelroute")
    assert not read()["routes"]
    click("direction", "sell")
    click("good", "cloth")
    page.locator("#quantity").select_option("small")
    dismiss()
    click("politics")
    partner(3)
    click("envoy")
    click("pact")
    assert read()["pairs"]["0-3"]["pact"]
    dismiss()
    click("next")
    page.locator("#sound").click()
    page.locator("#sound").click()
    click("stock")
    assert page.locator("dialog .history-list article").count() == 5
    dismiss()
    click("help")
    assert page.locator("dialog li").count() == 4
    dismiss()
    page.locator("h1").click()
    page.wait_for_timeout(4350)
    if gallery:
        picture = frame()
        picture.save(GAME/"assets"/"atlas.webp", "WEBP", quality=93, method=6)
        picture.resize((640, 360), Image.Resampling.LANCZOS).save(GAME/"assets"/"atlas-640.webp", "WEBP", quality=91)
    reset()
    click("politics")
    partner(3)
    page.locator("#strategy").select_option("supply")
    click("sortie")
    assert len(read()["forces"]) == 1
    click("next")
    state = read()
    battle_event = next(e for e in state["events"] if e["type"] == "battle" and e["a"] == 0)
    assert page.locator(".receipt svg").count() == 1
    battle = frame()
    click("peace")
    assert read()["pairs"]["0-3"]["truce"] > state["turn"]
    reset()

    # 攻略方針はセーブの現在値を読む。ブラウザのゲーム状態には書き込まない。
    # 作品と同じルールの計画器から、次に押す通常ボタンを一つ得る。
    moves = 0
    stages = []
    while True:
        s = read()
        if s["won"]:
            break
        assert s["turn"] < 80, (s["stage"], s["cities"][0])
        if not s["ap"]:
            click("next")
            continue
        proc = subprocess.run(["node", str(GAME/"tools"/"balance.cjs"), "move", "guild"],
                              input=json.dumps(s), encoding="utf-8", capture_output=True, check=True)
        m = json.loads(proc.stdout)
        if not m:
            click("next")
            continue
        dismiss()
        a = m["a"]
        if a == "trade":
            click("trade")
            partner(m["i"])
            click("good", m["k"])
            click("direction", "sell" if m["sell"] else "buy")
            page.locator("#quantity").select_option("max")
            click("deal")
        elif a == "build":
            click("build")
            click("erect", m["k"])
        elif a == "complete":
            click("charter")
            if s["stage"] == 1:
                click("path", "guild")
            click("complete")
            stages.append(s["turn"])
        else:
            click("politics")
            partner(m["i"])
            click(a)
        assert s["ap"] > read()["ap"], (s["turn"], m)
        moves += 1
    assert page.locator("dialog").is_visible() and "開通。" in page.locator("dialog").inner_text()
    end = frame()
    click("continue")
    assert page.locator("#viewScene .city-svg").count() == 1 and not page.locator("dialog").is_visible()
    click("history")
    click("filter", "legacy")
    assert "暁の大橋" in page.locator(".history-list").inner_text()
    dismiss()
    last = read()
    page.reload()
    assert read() == last
    reset()
    # 狭幅での主要操作と横方向のはみ出し。
    page.set_viewport_size({"width":390, "height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    click("order")
    assert page.locator("dialog").is_visible()
    dismiss()
    assert not errors, errors
    print(json.dumps({"seed": last["seed"], "turn": last["turn"], "actions": moves,
                      "stages": stages, "battle": battle_event["message"], "errors": errors}, ensure_ascii=False))
    if gallery:
        images = [city, battle, end]
        sheet = Image.new("RGB", (960, 3*540))
        for i, picture in enumerate(images):
            sheet.paste(picture.resize((960, 540), Image.Resampling.LANCZOS), (0,i*540))
        sheet.save(GAME/"tools"/"playthrough.webp", "WEBP", quality=88)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--gallery", action="store_true", help="実ゲームからギャラリー画像と検証図を更新")
    opt=parser.parse_args()
    server = ThreadingHTTPServer(("127.0.0.1",0), partial(QuietHandler, directory=str(GAME.parent)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel="chrome",headless=True)
            page=browser.new_page(viewport={"width":1280,"height":720},reduced_motion="reduce")
            page.goto(f"http://127.0.0.1:{server.server_port}/game24/")
            play(page,opt.gallery)
            browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()