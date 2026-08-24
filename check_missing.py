import re

tl = open('image-tools/src/data/toolsList.ts', encoding='utf-8').read()
tc = open('image-tools/src/data/toolConfigs.ts', encoding='utf-8').read()
ids = set(re.findall(r"id:\s*'([^']+)'", tl))
cfg = set(re.findall(r"^\s+'([a-z0-9-]+)':\s*\{", tc, re.M))
missing = sorted(ids - cfg)
print('toolsList count:', len(ids))
print('toolConfigs count:', len(cfg))
print('Missing configs:', missing)
