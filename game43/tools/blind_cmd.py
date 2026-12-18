# しおまち便 ― 目かくし試遊の操作を送る
#   python tools/blind_cmd.py WORKDIR '[{"click":[640,360]}, {"wait":800}]'
# 操作：{"click":[x,y]} {"move":[x,y]} {"drag":[x1,y1,x2,y2]} {"wheel":[x,y,dy]}
#       {"key":"Space"|"Enter"|"Esc"|"Left"|"Right"|"z"|"w"|"s"|"h"|"m"|"Tab"} {"wait":ms}
# 座標は 1280×720 の画面の位置（スクリーンショットと同じ）。実行後の画面の PNG のパスを表示する。
import sys, json, os, time, glob

WD = sys.argv[1]
acts = json.loads(sys.argv[2])
done = sorted(int(os.path.basename(f)[5:-5]) for f in glob.glob(WD + '/done_*.json'))
n = (done[-1] + 1) if done else 1
tmp = WD + '/cmd_%d.tmp' % n
json.dump(acts, open(tmp, 'w', encoding='utf-8'))
os.replace(tmp, WD + '/cmd_%d.json' % n)
t0 = time.time()
while not os.path.exists(WD + '/done_%d.json' % n):
    if time.time() - t0 > 90:
        print('timeout: サーバーから返事がない'); sys.exit(1)
    time.sleep(0.15)
time.sleep(0.05)
d = json.load(open(WD + '/done_%d.json' % n, encoding='utf-8'))
print(json.dumps(d, ensure_ascii=False))
