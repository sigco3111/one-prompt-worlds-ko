# 初見確認用の操作送信（blind_server.py へ）
# 例: python tools/blind_cmd.py click 640 360
#     python tools/blind_cmd.py rclick 640 360
#     python tools/blind_cmd.py move 640 360
#     python tools/blind_cmd.py drag 600 300 700 300
#     python tools/blind_cmd.py wheel 640 360 -200
#     python tools/blind_cmd.py key r
#     python tools/blind_cmd.py wait 3000
#     python tools/blind_cmd.py shot
import sys, json, urllib.request, urllib.parse

PORT = 8731
a = sys.argv[1:]
c = a[0] if a else 'shot'
q = {'c': c}
if c in ('click', 'rclick', 'move'):
    q.update(x=a[1], y=a[2])
elif c == 'drag':
    q.update(x=a[1], y=a[2], x2=a[3], y2=a[4])
elif c == 'wheel':
    q.update(x=a[1], y=a[2], dy=a[3] if len(a) > 3 else '100')
elif c == 'key':
    q.update(k=a[1])
elif c == 'wait':
    q.update(ms=a[1])
url = 'http://127.0.0.1:%d/?%s' % (PORT, urllib.parse.urlencode(q))
print(urllib.request.urlopen(url, timeout=60).read().decode('utf-8'))
