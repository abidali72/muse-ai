import subprocess
import time
import urllib.request
import json

proc = subprocess.Popen(
    ['python', '-m', 'uvicorn', 'app.main:app', '--host', '0.0.0.0', '--port', '8001'],
    cwd=r'C:\Users\HP\OneDrive\Desktop\muse ai\backend',
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE
)
time.sleep(3)

try:
    r = urllib.request.urlopen('http://localhost:8001/api/health')
    print('Health:', r.read().decode())
except Exception as e:
    print(f'Error: {e}')

proc.terminate()
proc.wait()
print('Done')