"""過去15版の記録を同一URLで移行する。各検査で隔離したブラウザ環境を使う。"""
import json
import io
import tarfile
import subprocess
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

from restart import KEY as SAVE, PAGES as ROUTE, PATHS, V2, VISITS, chapter, gold


ROOT = Path(__file__).resolve().parents[1]
BASES = {'0.1.0': '1213b2c:beyond6', '0.2.0': 'e47d6ea:beyond6',
         '0.3.0': '420a10d:beyond6', '0.3.1': 'db71f6b:beyond6',
         '0.4.0': '431bcc0:beyond6', '0.5.0': '78e038f:beyond6',
         '0.6.0': 'a54e0f9:beyond6', '0.7.0': '5621952:beyond6',
         '0.8.0': 'c1af7be:beyond6', '0.8.1': '7a06e96:beyond6',
         '0.9.0': 'b30746d:beyond6', '1.0.0': '34377a0:beyond6',
         '1.0.1': '2dd39c8:beyond6', '1.1.0': 'e0b7cad:beyond6'}
VERSION = '1.2.1'
BOOKS = ('1.1.0', VERSION)
V2_STAGES = [stage for stage in PATHS if not stage.startswith('X')]
REVISED = {'N10', 'O07'}
EXTRAS = [stage for stage in PATHS if stage.startswith('X') or stage in REVISED]
OLD_BOOKS = ('0.9.0', '1.0.0', '1.0.1')
OLD_PAGES = ['prologue', 'N06', 'canal', 'N12', 'sky', 'N18', 'castle', 'N24', 'epilogue']
PAGES = ['prologue', 'N06', 'grove', 'canal', 'N12', 'gate', 'sky', 'N18', 'bridge',
         'castle', 'N20', 'stitch', 'N24', 'release', 'epilogue']
SKY = ['N14', 'N16', 'N18']
CASTLE = ['N20', 'N22', 'N24']
OLD = 'onePromptWorlds.beyond6.v1'
WELCOME = 'onePromptWorlds.beyond6.welcome.'
STORY = 'onePromptWorlds.beyond6.story.'
TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript'}
CURRENT_FILES = {p.name: p.read_bytes() for p in ROOT.iterdir() if p.suffix in TYPES}


def historical_files(base):
    raw_files = subprocess.check_output(['git','archive','--format=tar',base], cwd=ROOT.parent)
    with tarfile.open(fileobj=io.BytesIO(raw_files)) as bundle:
        return {entry.name: bundle.extractfile(entry).read() for entry in bundle
                if '/' not in entry.name and Path(entry.name).suffix in TYPES}


class TestServer(ThreadingHTTPServer):
    # 全素材を再読込するたびに同時接続数が既定の待ち行列（5本）を超えないようにする。
    request_queue_size = 32


class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    disable_nagle_algorithm = True

    def do_GET(self):
        name = urlsplit(self.path).path.removeprefix('/beyond6/') or 'index.html'
        data = self.server.files.get(name)
        if data is None:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', TYPES[Path(name).suffix] + '; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


@contextmanager
def session(browser):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    try:
        yield page
        assert not errors, errors
    finally:
        context.close()


def raw(page, key=SAVE):
    return page.evaluate('key => localStorage.getItem(key)', key)


def current(page, key=SAVE):
    return json.loads(raw(page, key))


def click_button(page, name):
    # 版をまたぐ記録が目的。タップ位置とマウス操作は journey.py・browser.py で検査する。
    page.locator(f'[data-cmd="{name}"]:visible:enabled').last.evaluate('button=>button.click()')


def no_story(page):
    assert not page.locator('.story:visible').count(), page.locator('.story:visible').inner_text()


def story(page, *scenes):
    """頁の順序と、送った頁ごとの既読を確認。最後は絵本か盤面・結末に戻る。"""
    for scene in scenes:
        assert page.locator(f'.story[data-story="{scene}"]').is_visible(), scene
        click_button(page, 'story-next')
        assert raw(page, STORY + scene) == '1'
    no_story(page)


def check_records(data, record):
    assert data['activeRevision'] == 1 and data['migrated']
    assert data['record'] == {k: dict(r, revision=1) for k,r in record.items() if k not in REVISED}
    assert data['archive'] == {k: {'1': r} for k,r in record.items() if k in REVISED}


def migrated(page, previous, key=SAVE):
    old = json.loads(previous)
    data = current(page, key)
    assert data['id'] == f'O{old["index"]+1:02d}'
    record = {f'O{int(k)+1:02d}': v for k, v in old['record'].items()}
    if key == V2:
        assert data['record'] == record
    else:
        check_records(data, record)
        assert raw(page, V2) is None
    for k in ['started', 'ended', 'path', 'sound', 'fast']:
        assert data[k] == old[k], k
    # 移行元を温存し、起動を繰り返しても新しい保存先を再変換しない。
    converted = raw(page, key)
    for _ in range(2):
        page.reload()
        assert raw(page, OLD) == previous and raw(page, key) == converted
    return data


def verify(server, page, version):
    def click(name):
        click_button(page, name)

    def play(*keys):
        for key in keys:
            page.keyboard.press(key)
        page.keyboard.press('Space')

    # 旧版を実際に操作して第2面の途中を保存。手順を直接注入しない。
    page.goto(f'http://127.0.0.1:{server.server_port}/beyond6/')
    assert page.locator('html').get_attribute('data-version') == version
    click('begin')
    click('first')
    click('speed')
    click('sound')
    play('1', 'ArrowRight')
    click('next')
    play('ArrowDown')
    previous = raw(page, OLD)
    old = json.loads(previous)
    assert raw(page) is None
    assert old == dict(record={'0': dict(steps=1, gold=True)}, index=1, path=[[0, 2]],
                       started=True, ended=False, sound=False, fast=True)

    # URL もブラウザの保存領域も変えずに配信内容を更新。
    server.files = CURRENT_FILES
    page.reload()
    assert page.title() == '影縫いの少女'
    assert page.locator('html').get_attribute('data-version') == VERSION
    data = migrated(page, previous)
    assert set(data['unlocked']) == {'O01', 'O02'}
    assert not data['ending']
    click('begin')
    assert current(page) == data
    assert '02' in page.locator('#floorNo').inner_text()
    assert '×2' in page.locator('[data-cmd="speed"]').inner_text()
    assert '音を出す' in page.locator('nav .sound').get_attribute('title')
    assert 'リラ' in page.locator('[data-p="17"]').get_attribute('aria-label')
    click('undo')
    assert current(page) == dict(data, path=[])
    assert 'リラ' in page.locator('[data-p="12"]').get_attribute('aria-label')
    play('ArrowDown')
    assert current(page) == data
    play('ArrowLeft')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    best = {'O01': gold('O01'), 'O02': gold('O02')}
    assert current(page)['record'] == best

    # 目標手数を超えて再挑戦しても、以前の最短記録・金の印は維持する。
    click('retry')
    for key in ['ArrowDown', 'ArrowUp', 'ArrowDown']:
        play(key)
    assert page.locator('#dialog .medal.dim').is_visible()
    click('next')
    page.reload()
    click('begin')
    after = current(page)
    assert after['id'] == 'O03' and after['path'] == [] and after['record'] == best
    assert set(after['unlocked']) == {'O01', 'O02', 'O03'}
    assert raw(page, OLD) == previous


def turn(page, src, d):
    if src != '0':
        page.keyboard.press(src)
    page.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][int(d)])
    page.keyboard.press('Space')


def verify_patch(server, page):
    """保存形式が同じ v1.2.0 の実データは、更新・描画復旧で書き変わらない。"""
    server.files = historical_files('99f8af0:beyond6')
    page.goto(f'http://127.0.0.1:{server.server_port}/beyond6/')
    assert page.locator('html').get_attribute('data-version') == '1.2.0'
    for command in ['begin', 'first', 'speed', 'sound']:
        click_button(page, command)
    turn(page, '1', 1)
    click_button(page, 'next')
    turn(page, '0', 2)
    data = current(page)
    assert data['path'] == [[0, 2]] and data['record'] == {'O01': gold('O01')}
    assert not data['sound'] and data['fast'] and raw(page, STORY + 'prologue') == '1'
    snapshot = 'Object.fromEntries(Object.entries(localStorage))'
    before = page.evaluate(snapshot)
    server.files = CURRENT_FILES
    page.reload()
    assert page.locator('html').get_attribute('data-version') == VERSION
    click_button(page, 'begin')
    page.evaluate("""() => {
        const board = document.querySelector('#board');
        board.getContext('2d').reset();
        board.dispatchEvent(new Event('contextrestored'))
    }""")
    page.wait_for_function("document.querySelector('#board').getContext('2d').getImageData(160,130,1,1).data[3]===255")
    assert page.evaluate(snapshot) == before
    assert 'リラ' in page.locator('[data-p="17"]').get_attribute('aria-label')
    click_button(page, 'undo')
    assert current(page) == dict(data, path=[])
    print('v1.2.0 第2面の途中から更新・再開・描画復旧、全保存値の一致と一手戻しを確認')


def checkpoints(server, page, version):
    """12・13・15・18・21・24・30面版を実操作で完走し、移行境界の旧記録を採取する。"""
    # 旧4面は奪った相手が生き残り、鍵を画面で確かめられる③の火球で始める。
    paths = ['11', '0203', '1044', '32021333', '112300', '1333214421',
             '11', '03205401', '32015441', '230131542202', '4020541020', '2033430143']
    key = OLD if version == '0.3.1' else SAVE if version == VERSION else V2
    if key != OLD:
        paths.insert(3, '11')
    major, minor, _ = map(int, version.split('.'))
    if major >= 1:
        minor = 9  # v1.0.0 の盤面構成は v0.9.0 と同じ。
    if minor >= 5:
        paths[4:4] = ['2001', '441044']
    if minor >= 6:
        paths[8:8] = ['10', '110334']
        paths.insert(11, '00031331')
    if minor >= 7:
        paths.insert(13, '2101')
        paths.insert(15, '33234432')
        paths.insert(17, '0033021242')
    castle = {}
    if minor >= 8:
        paths.insert(19, '54')
        paths.insert(21, '215001')
        paths.append('2340543040')
    if version == VERSION:
        paths = list(PATHS.values())
    page.goto(f'http://127.0.0.1:{server.server_port}/beyond6/')
    assert page.locator('html').get_attribute('data-version') == version
    for cmd in ['begin', 'first', 'sound', 'speed']:
        click_button(page, cmd)
    for stage, path in enumerate(paths, 1):
        if version == VERSION:
            stage_id = list(PATHS)[stage-1]
            story(page, *ROUTE.get(stage_id, []))
            assert current(page)['id'] == stage_id
        elif version == '1.1.0':
            # 旧24面の順路で最後の2面と15場面を確かめる。
            story(page, *{6: ['N06'], 7: ['grove', 'canal'], 12: ['N12'], 13: ['gate', 'sky'],
                          18: ['N18'], 19: ['bridge', 'castle'], 20: ['N20'],
                          24: ['stitch', 'N24']}.get(stage, []))
        elif version in OLD_BOOKS:
            page_id = {6: 'N06', 7: 'canal', 12: 'N12', 13: 'sky', 18: 'N18',
                       19: 'castle', 24: 'N24'}.get(stage)
            if page_id:
                story(page, page_id)
            else:
                no_story(page)
        visit = stage_id if version == VERSION else f'N{stage}'
        if version in ('0.8.1', *OLD_BOOKS, *BOOKS) and visit in VISITS:
            page.locator('#game.visiting').wait_for(state='detached')
            assert raw(page, WELCOME + visit) == ('111' if visit == 'N24' else '1')
        if version != VERSION and stage == 20 and minor >= 8:
            # 金手順は1手で終わるため、一歩右へ動いた途中の旧記録も採取する。
            turn(page, '0', '1')
            castle['N20'] = raw(page, key)
            click_button(page, 'undo')
        for n, (src, d) in enumerate(zip(path[::2], path[1::2]), 1):
            turn(page, src, d)
            if path in ('32021333','22021333') and n == 1:
                middle = raw(page, key)
            if path == '1333214421' and n == 1:
                harbor = raw(page, key)
            if path == '03205401' and n == 2:
                garden = raw(page, key)
            if path == '2033430143' and n == 2:
                throne = raw(page, key)
            if version != VERSION and (stage, n) in ((22, 2), (24, 3)):
                castle[f'N{stage}'] = raw(page, key)
        assert '金の印を獲得' in page.locator('#dialog').inner_text(), stage
        if stage == len(paths):
            won = raw(page, key)
        click_button(page, 'next')
    if version in BOOKS:
        story(page, 'release', 'epilogue')
    elif version in OLD_BOOKS:
        story(page, 'epilogue')
    ended = raw(page, key)
    assert f'{len(paths)} / {len(paths)}' in page.locator('#dialog').inner_text()
    click_button(page, 'map')
    if key != OLD:
        click_button(page, 'chapter-4')
    click_button(page, f'floor-{len(paths)-1}')
    return middle, harbor, garden, throne, won, ended, raw(page, key), castle


def seed(server, page, previous, v2=None):
    # 新規コンテキストの空ページで保存値だけを復元。移行後は二度と注入しない。
    server.files = {**CURRENT_FILES, 'seed.html': b'<!doctype html>'}
    url = f'http://127.0.0.1:{server.server_port}/beyond6/'
    page.goto(url + 'seed.html')
    assert raw(page) is None and raw(page, OLD) is None and raw(page, V2) is None
    if previous is not None:
        page.evaluate('([k,v]) => localStorage.setItem(k,v)', [OLD, previous])
    if v2 is not None:
        page.evaluate('([k,v]) => localStorage.setItem(k,v)', [V2, v2])
    return url


def resume(server, page, previous, v2):
    page.goto(seed(server, page, previous, v2))
    assert page.locator('html').get_attribute('data-version') == VERSION
    if v2 is None:
        return migrated(page, previous)
    before = json.loads(v2)
    data = current(page)
    check_records(data, before['record'])
    for name in ['id','path','started','ended','sound','fast','ending','honors','retold']:
        assert data.get(name) == before.get(name), name
    # 旧順路の解放を保った上で、挿入先の直前がクリア済みなら新しい面も開く。
    unlocked = list(before['unlocked'])
    for order in (V2_STAGES, list(PATHS)):
        for prior, stage in zip(order,order[1:]):
            if prior in before['record'] and stage not in unlocked:
                unlocked.append(stage)
    assert data['unlocked'] == unlocked, (data['unlocked'], unlocked)
    converted = raw(page)
    for _ in range(2):
        page.reload()
        assert raw(page, OLD) == previous and raw(page, V2) == v2 and raw(page) == converted
    return data


def verify_insert(server, page, previous, v2=None):
    data = resume(server, page, previous, v2)
    assert data['id'] == 'O04' and data['path'] == [[3, 2]]
    expected = {'O01', 'O02', 'O03', 'N04', 'O04'}
    if v2:
        expected.add('N05')
        if 'N06' in data['record']:
            expected.add('N06')
    assert set(data['unlocked']) == expected
    for cmd in ['begin', 'menu', 'map', 'chapter-2']:
        click_button(page, cmd)
    assert page.locator('[data-stage="O04"]').is_enabled()
    assert page.locator('[data-stage="O05"]').is_disabled()
    for cmd in ['chapter-0', 'chapter-1']:
        click_button(page, cmd)
    assert page.locator('[data-stage="N04"]').is_enabled()
    assert page.locator('[data-stage="N05"]').is_enabled() == bool(v2)
    assert page.locator('[data-stage="N06"]').is_enabled() == ('N06' in expected)
    # 章の閲覧だけなら途中の手順も鍵も変わらない。
    for _ in range(2):
        click_button(page, 'close')
    assert current(page) == data
    assert page.locator('#floorName').inner_text() == '水車の河原'
    assert '07 / 30' in page.locator('#floorNo').inner_text()
    assert page.locator('.row.locked').get_attribute('data-id') == '3'
    click_button(page, 'undo')
    assert current(page) == dict(data, path=[])
    for key in ['3', 'ArrowDown', 'Space']:
        page.keyboard.press(key)
    assert current(page) == data
    assert raw(page, OLD) == previous


def verify_harbor(server, page, previous, v2=None):
    """旧6面を遊んでいる間に新しい面が前後に増えても、元の位置から続行可能。"""
    data = resume(server, page, previous, v2)
    assert data['id'] == 'O06' and data['path'] == [[1, 3]]
    assert not data['sound'] and data['fast']
    click_button(page, 'begin')
    assert '12 / 30' in page.locator('#floorNo').inner_text()
    assert page.locator('#floorName').inner_text() == '舟歌の港'
    assert 'リラ' in page.locator('[data-p="22"]').get_attribute('aria-label')
    assert '鏡狐' in page.locator('[data-p="23"]').get_attribute('aria-label')
    for cmd in ['menu', 'map', 'chapter-2']:
        click_button(page, cmd)
    for name in ['N09', 'O06']:
        assert page.locator(f'[data-stage={name}]').is_enabled()
    assert page.locator('[data-stage=N10]').is_enabled() == ('N09' in data['record'])
    assert page.locator('[data-stage=N12]').is_disabled()
    for _ in range(2):
        click_button(page, 'close')
    assert current(page) == data
    click_button(page, 'undo')
    assert current(page) == dict(data, path=[])
    for src, d in ['13', '33', '21', '44', '21']:
        turn(page, src, d)
    assert current(page)['record']['O06'] == gold('O06')
    click_button(page, 'next')
    assert current(page)['id'] == 'N12' and ('N10' in current(page)['unlocked']) == ('N09' in data['record'])
    story(page, 'N12')
    assert raw(page, OLD) == previous


def verify_garden(server, page, previous, v2=None):
    """旧8面の途中。前に挿入された巣は開き、後ろの五線譜はまだ開かない。"""
    data = resume(server, page, previous, v2)
    assert data['id'] == 'O08' and data['path'] == [[0, 3], [2, 0]]
    assert set(data['unlocked']).intersection(SKY) == {'N14'}
    click_button(page, 'begin')
    assert '17 / 30' in page.locator('#floorNo').inner_text()
    assert '影の主' in page.locator('[data-p="10"]').get_attribute('aria-label')
    assert page.locator('.row.locked').get_attribute('data-id') == '2'
    for cmd in ['menu', 'map', 'chapter-3']:
        click_button(page, cmd)
    assert page.locator('[data-stage=N14]').is_enabled()
    assert page.locator('[data-stage=N16]').is_disabled()
    assert page.locator('[data-stage=N18]').is_disabled()
    for _ in range(2):
        click_button(page, 'close')
    assert current(page) == data
    for src, d in ['54', '01']:
        turn(page, src, d)
    click_button(page, 'next')
    assert current(page)['id'] == 'N16'
    assert 'N18' not in current(page)['unlocked']
    assert raw(page, OLD) == previous


def verify_throne(server, page, previous, v2=None):
    """王城の旧最終面を途中から解く。旧5番は敵のまま。新しい終幕はまだ開かない。"""
    data = resume(server, page, previous, v2)
    assert data['id'] == 'O12' and data['path'] == [[2, 0], [3, 3]]
    assert not data['ending'] and set(CASTLE).intersection(data['unlocked']) == {'N20', 'N22'}
    click_button(page, 'begin')
    assert '29 / 30' in page.locator('#floorNo').inner_text()
    assert 'リラ' in page.locator('[data-p="12"]').get_attribute('aria-label')
    assert '影の主' in page.locator('[data-id="5"]').get_attribute('aria-label')
    assert page.locator('.row.locked').get_attribute('data-id') == '3'
    for src, d in ['43', '01', '43']:
        turn(page, src, d)
    assert '月の裏縫い' in page.locator('#dialog').inner_text()
    assert not current(page)['ending'] and 'N24' in current(page)['unlocked']
    click_button(page, 'next')
    assert current(page)['id'] == 'N24'
    story(page, 'stitch', 'N24')
    page.locator('#game.visiting').wait_for(state='detached')
    label = page.locator('.row.loan').get_attribute('aria-label')
    assert ('アルク' if 'N06' in data['record'] else '角の刺繍') in label
    for src, d in ['23', '40', '54', '30', '20']:
        turn(page, src, d)
    assert current(page)['ending'] and not current(page)['ended']
    # 旧版での途中記録から最終面に直行しても、24面・30面の全金は付けない。
    assert current(page)['honors'] == {'clear': [], 'gold': []}
    click_button(page, 'next')
    story(page, 'release', 'epilogue')
    assert current(page)['ended'] and page.locator('canvas.farewell').is_visible()
    assert raw(page, OLD) == previous


def finish_canal(page, before):
    """旧版ですでに O06 をクリアしている人は、紋の3面を追加で攻略できる。"""
    expected = set(before['record']) | {'N09', 'N12'}
    assert set(before['unlocked']) == expected
    assert len(before['record']) == 15
    for cmd in ['menu', 'map', 'chapter-2']:
        click_button(page, cmd)
    assert page.locator('[data-stage=N10]').is_disabled()
    assert page.locator('[data-stage=N12]').is_enabled()
    click_button(page, 'floor-8')
    assert current(page, V2)['id'] == 'N09'
    turn(page, '1', '0')
    click_button(page, 'next')
    assert current(page, V2)['id'] == 'N10'
    for src, d in ['11', '03', '34']:
        turn(page, src, d)
    click_button(page, 'next')
    assert current(page, V2)['id'] == 'O06'
    for cmd in ['menu', 'map', 'chapter-2', 'floor-11']:
        click_button(page, cmd)
    for src, d in ['00', '03', '13']:
        turn(page, src, d)
    waiting = current(page, V2)
    assert waiting['id'] == 'N12' and waiting['path'] == [[0, 0], [0, 3], [1, 3]]
    assert waiting['honors'] == before['honors']
    for _ in range(2):
        page.reload()
        click_button(page, 'begin')
        assert current(page, V2) == waiting
        assert 'リラ' in page.locator('[data-p="16"]').get_attribute('aria-label')
        assert '水門守ミオ' in page.locator('[data-p="18"]').get_attribute('aria-label')
        assert page.locator('.row.locked').get_attribute('data-id') == '1'
    turn(page, '3', '1')
    click_button(page, 'next')
    no_story(page)  # 次章の先頭を旧版で既にクリアしている。
    page.reload()
    after = current(page, V2)
    assert after['record'] == dict(before['record'], N09=dict(steps=1, gold=True),
                                   N10=dict(steps=3, gold=True), N12=dict(steps=4, gold=True))
    assert after['id'] == 'O07' and set(after['unlocked']) == expected | {'N10'}
    assert after['ending'] and after['fast'] and not after['sound']
    assert after['honors'] == {key: counts + [18] for key, counts in before['honors'].items()}
    click_button(page, 'map')
    click_button(page, 'ending')
    assert '18 / 18' in page.locator('#dialog').inner_text()


def finish_sky(page, before):
    """旧18面を開放したままこだまの3面を遊び、保存手順から予告を復元する。"""
    expected = set(before['record']) | set(SKY)
    assert len(before['record']) == 18 and set(before['unlocked']) == expected
    for cmd in ['map', 'chapter-3']:
        click_button(page, cmd)
    assert page.locator('.stop:enabled').count() == 6
    assert page.locator('.stop .gilt').count() == 3
    click_button(page, 'floor-13')

    def check_echo(text, skill, lock):
        row = page.locator('.row[data-echo]')
        assert row.locator('.echoNow').text_content() == skill
        assert text in row.get_attribute('aria-label')
        assert page.locator('.row.locked').get_attribute('data-id') == lock

    def reload_echo(stage, path, text, skill, lock):
        saved = current(page, V2)
        assert saved['id'] == stage and saved['path'] == path
        assert 'memory' not in saved and saved['honors'] == before['honors']
        check_echo(text, skill, lock)
        for _ in range(2):
            page.reload()
            click_button(page, 'begin')
            assert current(page, V2) == saved
            check_echo(text, skill, lock)

    turn(page, '2', '1')
    check_echo('右へ火球', '火球', '2')
    turn(page, '1', '3')
    reload_echo('N14', [[2, 1], [1, 3]], '左へ火球', '火球', '1')
    click_button(page, 'undo')
    check_echo('右へ火球', '火球', '2')
    turn(page, '0', '1')
    click_button(page, 'next')
    assert current(page, V2)['id'] == 'O08'

    for cmd in ['menu', 'map', 'chapter-3', 'floor-15']:
        click_button(page, cmd)
    turn(page, '3', '0')
    check_echo('上へ火球', '火球', '3')
    click_button(page, 'undo')
    turn(page, '3', '3')
    reload_echo('N16', [[3, 3]], '左へ火球', '火球', '3')
    for src, d in ['23', '44', '32']:
        turn(page, src, d)
    click_button(page, 'next')
    assert current(page, V2)['id'] == 'O09'

    for cmd in ['menu', 'map', 'chapter-3', 'floor-17']:
        click_button(page, cmd)
    for src, d in ['00', '33']:
        turn(page, src, d)
    check_echo('左へ鏡渡り', '鏡渡り', '3')
    for src, d in ['02', '12']:
        turn(page, src, d)
    reload_echo('N18', [[0, 0], [3, 3], [0, 2], [1, 2]], '下へ槍突き', '槍突き', '1')
    assert '鐘守シラベ' in page.locator('[data-p="21"]').get_attribute('aria-label')
    assert '火の魔女' in page.locator('[data-p="24"]').get_attribute('aria-label')
    turn(page, '4', '2')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    click_button(page, 'next')
    no_story(page)
    page.reload()
    after = current(page, V2)
    assert after['record'] == dict(before['record'], N14=dict(steps=2, gold=True),
                                   N16=dict(steps=4, gold=True), N18=dict(steps=5, gold=True))
    assert after['id'] == 'O10' and set(after['unlocked']) == expected
    assert after['ending'] and after['fast'] and not after['sound']
    assert after['honors'] == {key: counts + [21] for key, counts in before['honors'].items()}
    click_button(page, 'map')
    click_button(page, 'ending')
    assert '21 / 21' in page.locator('#dialog').inner_text()


def finish_castle(page, before):
    """旧終幕の閲覧・盤面復帰、助けを借りた後の再開、王のこだま、新しい見送りを確認。"""
    assert len(before['record']) == 21 and set(before['unlocked']) == set(before['record']) | set(CASTLE)
    for cmd in ['map', 'chapter-4', 'floor-19']:
        click_button(page, cmd)
    story(page, 'N20')
    page.locator('#game.visiting').wait_for(state='detached')
    assert current(page, V2)['id'] == 'N20'
    assert 'アルク' in page.locator('.row.loan').get_attribute('aria-label')
    turn(page, '5', '4')
    click_button(page, 'next')
    assert current(page, V2)['id'] == 'O11'
    for cmd in ['menu', 'map', 'chapter-4', 'floor-21']:
        click_button(page, cmd)
    page.locator('#game.visiting').wait_for(state='detached')
    assert current(page, V2)['id'] == 'N22'
    assert 'シラベ' in page.locator('.row.loan').get_attribute('aria-label')
    turn(page, '2', '1')

    def reload_loan(stage, path, echo, lock):
        saved = current(page, V2)
        assert saved['id'] == stage and saved['path'] == path
        assert 'memory' not in saved and 'loan' not in saved and saved['honors'] == before['honors']
        page.reload()
        click_button(page, 'begin')
        assert current(page, V2) == saved
        assert page.locator('.row.locked').get_attribute('data-id') == lock
        assert echo in page.locator('.row[data-echo]').get_attribute('aria-label')
        assert page.locator('.row.loan').get_attribute('aria-disabled') == str(lock == '5').lower()

    # 配置と記憶の同じ二手でも、奪った相手だけが異なる。
    turn(page, '1', '0')
    reload_loan('N22', [[2, 1], [1, 0]], '上へ火球', '1')
    click_button(page, 'undo')
    turn(page, '5', '0')
    reload_loan('N22', [[2, 1], [5, 0]], '上へ火球', '5')
    turn(page, '0', '1')
    click_button(page, 'next')
    assert current(page, V2)['id'] == 'O12'
    for cmd in ['menu', 'map', 'chapter-4', 'floor-23']:
        click_button(page, cmd)
    story(page, 'N24')
    page.locator('#game.visiting').wait_for(state='detached')
    for src, d in ['23', '40', '54']:
        turn(page, src, d)
    reload_loan('N24', [[2, 3], [4, 0], [5, 4]], '四方跳ね', '5')
    assert '影の王' in page.locator('[data-p="0"]').get_attribute('aria-label')
    assert 'リラ' in page.locator('[data-p="20"]').get_attribute('aria-label')
    waiting = raw(page, V2)
    for cmd in ['menu', 'map', 'ending']:
        click_button(page, cmd)
    no_story(page)
    assert '23 / 24' in page.locator('#dialog').inner_text()
    assert page.locator('canvas.farewell').count() == 0
    click_button(page, 'resume')
    assert raw(page, V2) == waiting
    turn(page, '3', '0')
    turn(page, '4', '0')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    after = current(page, V2)
    assert after['record'] == dict(before['record'], N20=dict(steps=1, gold=True),
                                   N22=dict(steps=3, gold=True), N24=dict(steps=5, gold=True))
    assert after['honors'] == {key: counts + [24] for key, counts in before['honors'].items()}
    assert after['ending'] and not after['ended'] and after['fast'] and not after['sound']
    click_button(page, 'next')
    story(page, 'release', 'epilogue')
    assert '24 / 24' in page.locator('#dialog').inner_text()
    assert current(page, V2)['ended'] and page.locator('canvas.farewell').is_visible()
    page.reload()
    click_button(page, 'map')
    click_button(page, 'ending')
    story(page, 'release', 'epilogue')
    assert page.locator('canvas.farewell').is_visible()
    assert current(page, V2) == dict(after, ended=True)


def verify_castle_resume(server, page, stage, sample):
    """王城の保存手順途中は、登場絵や共闘が既読でなくても盤面から再開する。"""
    path, pos, echo, finish, par = {
        'N20': ([[0, 1]], 22, None, ['54'], 1),
        'N22': ([[2, 1], [5, 0]], 12, '上へ火球', ['01'], 3),
        'N24': ([[2, 3], [4, 0], [5, 4]], 20, '四方跳ね', ['30', '40'], 5),
    }[stage]
    data = resume(server, page, None, sample)
    assert data['id'] == stage and data['path'] == path and stage not in data['record']
    assert not data['ending'] and data['fast'] and not data['sound']
    click_button(page, 'begin')
    no_story(page)
    assert current(page) == data and raw(page, V2) == sample and not page.locator('#game.visiting').count()
    assert raw(page, WELCOME + stage) is None
    assert 'リラ' in page.locator(f'[data-p="{pos}"]').get_attribute('aria-label')
    if echo:
        assert page.locator('.loan.locked').is_visible()
        assert echo in page.locator('.row[data-echo]').get_attribute('aria-label')
    click_button(page, 'undo')
    assert not page.locator('#game.visiting').count()
    no_story(page)
    assert current(page) == dict(data, path=path[:-1])
    if echo:
        turn(page, '5', str(path[-1][1]))
        assert current(page) == data and raw(page, V2) == sample
    for src, d in finish:
        turn(page, src, d)
    assert current(page)['record'][stage] == dict(steps=par, gold=True, revision=1)
    assert current(page)['ending'] == (stage == 'N24')


def verify_reunion(server, page, retry, version):
    """実際に完走したタブで進行・共闘・旅の絵本の既読を維持して更新する。"""
    def bookmarks():
        return page.evaluate('prefix => Object.fromEntries(Object.keys(localStorage)'
                             '.filter(k=>k.startsWith(prefix)).map(k=>[k.slice(prefix.length),localStorage[k]]))', STORY)

    expected = dict.fromkeys(PAGES if version == '1.1.0' else OLD_PAGES if version in OLD_BOOKS else [], '1')
    assert bookmarks() == expected
    seen = {stage: raw(page, WELCOME + stage) for stage in CASTLE}
    assert seen == dict(N20='1', N22='1', N24='111')
    assert raw(page, V2) == retry and current(page, V2)['path'] == []
    server.files = CURRENT_FILES
    page.reload()
    assert page.locator('html').get_attribute('data-version') == VERSION
    assert raw(page, V2) == retry
    retry = raw(page)
    assert current(page)['migrated'] and len(current(page)['record']) == 22
    click_button(page, 'begin')
    no_story(page)
    assert not page.locator('#game.visiting').count() and raw(page) == retry
    # 勝利済みの主を地図から選び直しても、初見向けの一枚絵を待たない。
    for stage in ('N06','N12','N18','N20','N22','N24'):
        index = list(PATHS).index(stage)
        for cmd in ['menu', 'map', f'chapter-{chapter(index+1)}', f'floor-{index}']:
            click_button(page, cmd)
        no_story(page)
        assert not page.locator('#game.visiting').count()
        assert current(page)['id'] == stage
    assert raw(page) == retry
    click_button(page, 'welcome')
    assert page.locator('#game.visiting').count() == 1
    page.keyboard.press('Space')
    assert not page.locator('#game.visiting').count()
    assert raw(page) == retry and {stage: raw(page, WELCOME + stage) for stage in CASTLE} == seen
    assert bookmarks() == expected
    for cmd in ['menu', 'map', 'album']:
        click_button(page, cmd)
    assert page.locator('.leaves button:enabled').count() == len(PAGES)
    click_button(page, 'read-canal')
    story(page, 'canal')
    click_button(page, 'read-epilogue')
    story(page, 'epilogue')
    assert page.locator('.leaves button:enabled').count() == len(PAGES)
    assert bookmarks() == {**expected, 'canal': '1', 'epilogue': '1'}
    assert raw(page) == retry
    # 以前の9頁の既読があっても新しい結びまで一括で読める。
    click_button(page, 'read-all')
    story(page, *PAGES)
    assert bookmarks() == dict.fromkeys(PAGES, '1')
    assert page.locator('.leaves button:enabled').count() == len(PAGES)
    click_button(page, 'close')
    click_button(page, 'ending')
    story(page, 'release', 'epilogue')
    assert page.locator('canvas.farewell').is_visible()
    click_button(page, 'resume')
    assert page.locator('#floorName').is_visible()
    assert raw(page) == retry
    print(f'v{version} 全金のタブで共闘と絵本の既読・見返し、主の再挑戦を確認')


def complete(page, data):
    """章選択から旧版にない盤面を金で埋める。最後の1面までは新しい栄誉が付かない。"""
    record = data['record'].copy()
    for index, (stage,path) in enumerate(PATHS.items()):
        if stage in record:
            continue
        for cmd in ['map', f'chapter-{chapter(index+1)}', f'floor-{index}']:
            click_button(page, cmd)
        if stage in ('N06', 'N12', 'N18', 'N20', 'N24'):
            story(page, stage)
        if stage in VISITS:
            page.locator('#game.visiting').wait_for(state='detached')
        assert current(page)['id'] == stage and current(page)['activeRevision'] == gold(stage)['revision']
        for src, d in zip(path[::2],path[1::2]):
            turn(page, src, d)
        assert '金の印を獲得' in page.locator('#dialog').inner_text(), stage
        record[stage] = gold(stage)
        after = current(page)
        assert after['record'] == record and after['archive'] == data['archive']
        assert after['honors'] == {k: counts + ([30] if len(record)==30 else [])
                                   for k, counts in data['honors'].items()}
        if stage == 'N24':
            click_button(page, 'next')
            story(page, 'release', 'epilogue')
        else:
            click_button(page, 'retry')
            click_button(page, 'menu')
    assert len(record) == 30
    page.reload()
    assert current(page)['record'] == record
    click_button(page, 'map')
    click_button(page, 'ending')
    story(page, 'release', 'epilogue')
    assert '30 / 30' in page.locator('#dialog').inner_text()


def verify_last(server, page, previous, v2=None):
    data = resume(server, page, previous, v2)
    size = len(json.loads(v2 or previous)['record'])
    assert data['id'] == ('N24' if size == 24 else 'O12') and data['ending']
    assert data['honors'] == {'clear': [size], 'gold': [size]}
    assert len(data['record']) + len(data['archive']) == size
    assert data['fast'] and not data['sound']
    if size == 24:
        assert len(data['record']) == 22 and set(data['unlocked']) == set(PATHS)
        if not data['path']:
            # 旧版の全金達成者でも、手順なしで入り直せば開幕演出が一度だけ入る。
            assert raw(page, WELCOME + 'N24') is None
            click_button(page, 'begin')
            no_story(page)
            page.locator('#game.visiting').wait_for(state='detached')
            assert raw(page, WELCOME + 'N24') == '111' and current(page) == data
            page.reload()
            click_button(page, 'begin')
            assert not page.locator('#game.visiting').count() and current(page) == data
            click_button(page, 'menu')
    if data['ended']:
        missing = {12:'N04', 13:'N05', 15:'N09', 18:'N10', 21:'N10', 24:'N10'}[size]
        assert page.locator('#title .gold').inner_text().strip() == '新しい面へ'
        page.keyboard.press('Enter')
        assert page.locator(f'[data-stage={missing}]').is_enabled()
        if missing in EXTRAS:
            assert page.locator('.stop').evaluate_all('els=>els.map(e=>e.dataset.stage)') == EXTRAS
        page.keyboard.press('Escape')
        assert current(page) == data
    click_button(page, 'map')
    click_button(page, 'ending')
    if size == 24:
        story(page, 'release', 'epilogue')
        assert page.locator('canvas.farewell').is_visible()
        assert '旧24面 全金達成' in page.locator('#dialog').inner_text()
    else:
        no_story(page)
        assert page.locator('canvas.farewell').count() == 0
    assert f"{len(data['record'])} / 30" in page.locator('#dialog').inner_text()
    assert current(page) == data
    if size < 24 and data['ended']:
        click_button(page, 'backtitle')
        complete(page, data)
    assert raw(page, OLD) == previous and raw(page, V2) == v2


def verify_partial(server, browser, retry):
    # 達成履歴と閲覧権を別々に調べるため、旧版の実記録の一部を変えた標本も用意。
    old = json.loads(retry)
    old['record']['0']['gold'] = False
    for complete in (True, False):
        if not complete:
            old['record'] = {'11': old['record']['11']}
        previous = json.dumps(old)
        with session(browser) as page:
            page.goto(seed(server, page, previous))
            data = migrated(page, previous)
            assert data['honors'] == {'clear': [12] if complete else [], 'gold': []}
            assert data['ending'] and not data['ended']
            click_button(page, 'map')
            click_button(page, 'ending')
            assert 'ふたりの帰り道' in page.locator('#dialog').inner_text()
            assert raw(page, OLD) == previous
    print('旧全クリアで金が一部、旧最終面のみクリアの標本で終幕閲覧を確認')


def verify_chain(server, browser, page, previous, legacy, forest, canal, sky):
    """旧キーを残したまま12面版→13面版→15面版→18面版→21面版→24面版→30面版と同じオリジンで遊び続ける。"""
    url = seed(server, page, previous)
    server.files = legacy
    page.goto(url)
    migrated(page, previous, V2)
    # 旧12面を解放済みでも、13面版で兎の飛び石を飛ばしていれば先の2面は開かない。
    with session(browser) as other:
        pending = resume(server, other, previous, raw(page, V2))
        # 旧12面のO11も通過済みなので、その直後の追加面X42は選べる。
        expected = set(pending['record']) | {'O07','N04','N09','N12','X42'} | set(SKY + CASTLE)
        assert set(pending['unlocked']) == expected, pending['unlocked']
        assert len(pending['record']) == 11 and 'N04' not in pending['record']
    server.files = legacy
    for cmd in ['map', 'chapter-1', 'floor-3']:
        click_button(page, cmd)
    turn(page, '1', '1')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    assert current(page, V2)['honors'] == {'clear': [12, 13], 'gold': [12, 13]}
    click_button(page, 'next')
    turn(page, '3', '2')
    before = current(page, V2)
    server.files = forest
    page.reload()
    assert current(page, V2) == dict(before, unlocked=before['unlocked'] + ['N05'])
    for cmd in ['begin', 'menu', 'map', 'chapter-1', 'floor-4']:
        click_button(page, cmd)
    turn(page, '2', '0')
    turn(page, '0', '1')
    click_button(page, 'next')
    turn(page, '4', '4')
    data = current(page, V2)
    assert data['id'] == 'N06' and data['path'] == [[4, 4]]
    for _ in range(2):
        page.reload()
        click_button(page, 'begin')
        assert current(page, V2) == data
        assert page.locator('.row.locked').get_attribute('data-id') == '4'
    turn(page, '1', '0')
    turn(page, '4', '4')
    after = current(page, V2)
    assert after['honors'] == {'clear': [12, 13, 15], 'gold': [12, 13, 15]}
    assert after['record'] == dict(before['record'], N05=dict(steps=2, gold=True), N06=dict(steps=3, gold=True))
    click_button(page, 'next')
    before = current(page, V2)
    server.files = canal
    page.reload()
    assert current(page, V2) == dict(before, unlocked=before['unlocked'] + ['N09', 'N12'])
    click_button(page, 'begin')
    finish_canal(page, current(page, V2))
    before = current(page, V2)
    server.files = sky
    page.reload()
    assert current(page, V2) == dict(before, unlocked=before['unlocked'] + SKY)
    finish_sky(page, current(page, V2))
    assert raw(page, OLD) == previous
    assert current(page, V2)['honors'] == {'clear': [12, 13, 15, 18, 21], 'gold': [12, 13, 15, 18, 21]}
    before = current(page, V2)
    server.files = historical_files(BASES['1.1.0'])
    page.reload()
    assert current(page, V2) == dict(before, unlocked=before['unlocked'] + CASTLE)
    finish_castle(page, current(page, V2))
    assert raw(page, OLD) == previous
    assert current(page, V2)['honors'] == {'clear': [12, 13, 15, 18, 21, 24], 'gold': [12, 13, 15, 18, 21, 24]}
    before = raw(page, V2)
    server.files = CURRENT_FILES
    page.reload()
    data = current(page)
    assert data['honors'] == json.loads(before)['honors'] and len(data['record']) == 22
    complete(page, data)
    assert raw(page, OLD) == previous and raw(page, V2) == before
    assert current(page)['honors'] == dict.fromkeys(['clear','gold'], [12,13,15,18,21,24,30])
    print('12→13→15→18→21→24→30面の連続更新、全章の主の途中再開、7世代の全金履歴を確認')


def verify_protection(server, browser, middle):
    old = json.loads(middle)
    damaged = [
        ('{', None), (json.dumps(dict(old, index=12)), None),
        (json.dumps(dict(old, path=[[5, 0]])), None),
        (json.dumps(dict(old, record={'0': {'steps': 3, 'gold': False}})), None),
        (middle, '{'), (middle, json.dumps({'id': 'N99', 'record': {}, 'path': []})),
        (middle, json.dumps(dict(id='O01', record=[], path=[], unlocked=['O01'],
                                 honors=dict(clear=[], gold=[]))))
    ]
    for i, (v1, v2) in enumerate(damaged):
        with session(browser) as page:
            page.goto(seed(server, page, v1, v2))
            assert '保存できません' in page.locator('#notice').text_content(), i
            page.keyboard.press('m')
            assert raw(page, OLD) == v1 and raw(page, V2) == v2 and raw(page) is None
    # 容量不足と、書き込んでも値が残らない場合。現在のタブでは続きを遊べる。
    for failure in ["throw new DOMException('容量不足', 'QuotaExceededError')", 'return']:
        with session(browser) as page:
            url = seed(server, page, middle)
            page.add_init_script('Storage.prototype.setItem = () => {' + failure + '}')
            page.goto(url)
            click_button(page, 'begin')
            assert page.locator('#floorName').inner_text() == '水車の河原'
            assert '保存できません' in page.locator('#notice').text_content()
            click_button(page, 'undo')
            assert raw(page, OLD) == middle and raw(page) is None
    # ストレージ自体を利用できない環境でも、次の面への開放はタブ内で進む。
    with session(browser) as page:
        url = seed(server, page, None)
        page.add_init_script("""Object.defineProperty(window,'localStorage',{
            get(){throw new DOMException('利用不可','SecurityError')}
        })""")
        page.goto(url)
        assert '保存できません' in page.locator('#notice').text_content()
        for cmd in ['begin', 'first']:
            click_button(page, cmd)
        turn(page, '1', '1')
        click_button(page, 'next')
        assert '02 / 30' in page.locator('#floorNo').inner_text()
        click_button(page, 'menu')
        assert '保存できません' in page.locator('#dialog').inner_text()
    print(f'無効な記録{len(damaged)}種、容量不足・書き込み失敗・取得拒否の模擬を確認')


def verify_tabs(server, browser, middle):
    """同じ保存領域を使う2枚のタブ。古いタブの操作が新しい金の印を消さない。"""
    with session(browser) as page:
        url = seed(server, page, middle)
        page.goto(url)
        # 読み込んだだけでは、旧版のキー順や空白を含む記録を書き直さない。
        before = json.dumps(current(page), sort_keys=True)
        page.evaluate('([k,v])=>localStorage.setItem(k,v)', [SAVE, before])
        page.reload()
        click_button(page, 'begin')
        assert raw(page) == before
        other = page.context.new_page()
        other.set_default_timeout(6000)
        try:
            errors = []
            other.on('pageerror', lambda e: errors.append(str(e)))
            other.goto(url)
            click_button(other, 'begin')
            assert raw(other) == before
            for src, d in ['02', '13', '33']:
                turn(page, src, d)
            click_button(page, 'next')
            recent = raw(page)
            assert current(page)['record']['O04'] == gold('O04')
            assert current(page)['id'] == 'O05'
            other.keyboard.press('m')
            assert '別のタブ' in other.locator('#notice').text_content()
            click_button(other, 'undo')
            click_button(other, 'menu')
            assert '再読み込み' in other.locator('#dialog').inner_text()
            assert raw(other) == recent and raw(page) == recent
            other.reload()
            click_button(other, 'begin')
            assert other.locator('#floorName').inner_text() == '鏡の湖'
            assert raw(other) == recent and raw(other, OLD) == middle
            other.keyboard.press('m')
            assert current(other) == dict(json.loads(recent), sound=not json.loads(recent)['sound'])
            assert not errors, errors
        finally:
            other.close()
    print('未変更なら保存文字列を維持。別タブの更新後は上書きを止め、再読み込みで金と現在地を復元')


if __name__ == '__main__':
    with TestServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch()
        try:
            with session(browser) as page:
                verify_patch(server, page)
            with session(browser) as page:
                checkpoints(server, page, VERSION)
                assert all(raw(page, STORY + scene) == '1' for scene in PAGES)
                assert current(page)['honors'] == {'clear': [30], 'gold': [30]}
                print(f'v{VERSION} の新規プレイ、30面全金、15場面の順序・既読、共闘、終章後の地図を確認')
            for version, base in BASES.items():
                legacy = historical_files(base)
                server.files = legacy
                if version in ('0.4.0', '0.5.0', '0.6.0', '0.7.0', '0.8.0', '0.8.1', *OLD_BOOKS, '1.1.0'):
                    with session(browser) as page:
                        middle, harbor, garden, throne, won, ended, retry, castle = checkpoints(server, page, version)
                        if version in ('0.8.1', *OLD_BOOKS, '1.1.0'):
                            verify_reunion(server, page, retry, version)
                    with session(browser) as page:
                        verify_insert(server, page, None, middle)
                    with session(browser) as page:
                        verify_harbor(server, page, None, harbor)
                    with session(browser) as page:
                        verify_garden(server, page, None, garden)
                    with session(browser) as page:
                        verify_throne(server, page, None, throne)
                    for v2 in [won, ended, retry]:
                        with session(browser) as page:
                            verify_last(server, page, None, v2)
                    print(f'v{version} の河原・港・花園・玉座の途中再開、勝利直後・終幕後・再挑戦、開放順と全金履歴を確認')
                    if version == '0.4.0':
                        forest_start = legacy
                    elif version == '0.5.0':
                        forest_end = legacy
                    elif version == '0.6.0':
                        canal_end = legacy
                    elif version == '0.7.0':
                        with session(browser) as page:
                            verify_chain(server, browser, page, ended12, forest_start, forest_end, canal_end, legacy)
                    elif version in ('0.8.0', '0.8.1', *OLD_BOOKS, '1.1.0'):
                        for stage in CASTLE:
                            with session(browser) as page:
                                verify_castle_resume(server, page, stage, castle[stage])
                        print(f'v{version} の王城3面の途中手順、開幕の省略、鍵、こだま、一手戻しと金の取得を確認')
                    continue
                with session(browser) as page:
                    verify(server, page, version)
                print(f'v{version} からの再開、設定、一手戻し、最短手数と金の印の保持を確認')
                if version == '0.3.1':
                    server.files = legacy
                    with session(browser) as page:
                        middle, harbor, garden, throne, won, ended, retry, _ = checkpoints(server, page, version)
                        ended12 = ended
                    with session(browser) as page:
                        verify_insert(server, page, middle)
                    with session(browser) as page:
                        verify_harbor(server, page, harbor)
                    with session(browser) as page:
                        verify_garden(server, page, garden)
                    with session(browser) as page:
                        verify_throne(server, page, throne)
                    print('旧4・6・8・12面の途中手順、章の閲覧、開放状態を確認')
                    for previous in [won, ended, retry]:
                        with session(browser) as page:
                            verify_last(server, page, previous)
                    print('旧12面の勝利直後・終幕後・再挑戦、終幕閲覧と全金の達成履歴を確認')
                    verify_partial(server, browser, retry)
                    verify_protection(server, browser, middle)
                    verify_tabs(server, browser, middle)
        finally:
            browser.close()
            server.shutdown()
