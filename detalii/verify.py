"""python verify.py path/to/s0050.nii.gz [path/to/v08/volume-v08.bin]"""
from pathlib import Path
import gzip,sys,hashlib,json,numpy as np
root=Path(__file__).parent
src=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(src).hexdigest()=='b91c15392d408c1273bbb0f41ce654c49179f15fb061127d6a1331e15b41c561'
vol=np.frombuffer(gzip.decompress(src),'<i2',offset=352).reshape(399,182,261)[::-1,::-1,::-1]
hashes=json.JSONDecoder().raw_decode((root/'index.html').read_text().split('const hashes=')[1])[0]
assert len(hashes)==36
for i,h in enumerate(hashes):
 data=gzip.decompress((root/f'ct09-{i}.bin').read_bytes())
 assert hashlib.sha256(data).hexdigest()==h
 assert data[:8*182*261*2]==vol[i*8:i*8+8].tobytes()
if len(sys.argv)>2:
 old=np.frombuffer(gzip.open(sys.argv[2]).read(),np.uint8,count=288*320**2).reshape(288,320,320)
 assert np.array_equal(old[:,69:251,29:290],np.clip(np.rint((vol[:288]+1024)/10),0,255))
print('OK: 36 blocks, 288 slices, 13,680,576 voxels')
