"""Authoring only. Read saved meshes/placements locally; never modify or upload CAD sources."""
import argparse, json, sys
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument("--reader-dir",type=Path,required=True)
parser.add_argument("--source-dir",type=Path,required=True)
parser.add_argument("--output",type=Path,required=True)
args=parser.parse_args()
sys.path.insert(0,str((args.reader_dir/"src").resolve()))
from sldprt.blocks import read_blocks
from sldprt.assembly import read_assembly
source=args.source_dir/"Assem1.SLDASM"
def resolve(name):
    match=next((p for p in args.source_dir.iterdir() if p.name.lower()==name.lower()),None)
    return match.read_bytes() if match else None
combined,components,report=read_assembly(read_blocks(source.read_bytes()),resolve=resolve)
if not report.complete:
    raise RuntimeError(report.summary())
parts=[{"name":c.name,"hidden":c.hidden,"transform":c.transform,"vertices":c.mesh.vertices,"triangles":c.mesh.triangles} for c in components]
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text(json.dumps(parts),encoding="utf-8")
print(report.summary())
