#!/bin/bash
# Usage: BLENDER=/path/to/blender scripts/render_all.sh   (renders 07_renders/frames/<seg>/f_NNNN.png at 1280x720, 12 fps)
cd "$(dirname "$0")/.."
BLENDER=${BLENDER:-blender}
ls 02_content/segments.json >/dev/null
python3 -c "import json;print('\n'.join(s['id'] for s in json.load(open('02_content/segments.json'))))" | \
 xargs -P 4 -I{} sh -c "$BLENDER -b --threads 1 -P 05_blender/scripts/render_segment.py -- {} 12 1280 720 07_renders/frames > 07_renders/log_{}.txt 2>&1; echo finished {}"
