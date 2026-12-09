# 遊ぶための命令を送る（play_server.py が動いていること）
# 例: python play.py shot / text / click 640 360 / rclick x y / move x y / drag x1 y1 x2 y2 [right] / wheel x y 300 / key Escape / key w 0.6 / wait 10
import sys, urllib.request
port = 8791
args = sys.argv[1:]
if args and args[0].startswith('--port='):
    port = int(args[0].split('=')[1]); args = args[1:]
req = urllib.request.Request('http://127.0.0.1:%d/' % port, data=' '.join(args).encode('utf-8'), method='POST')
with urllib.request.urlopen(req, timeout=120) as r:
    sys.stdout.reconfigure(encoding='utf-8')
    print(r.read().decode('utf-8'))
