#!/usr/bin/env python3
"""Audit ayah boundary arrays; flags missing surahs, wrong counts, nonmonotonic and implausible gaps."""
import json, csv, sys
from pathlib import Path
QURAN_COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]
def main():
    p=Path(sys.argv[1] if len(sys.argv)>1 else "mulla_timings.json")
    data=json.loads(p.read_text(encoding="utf-8"))
    rows=[]
    for s,n in enumerate(QURAN_COUNTS,1):
        a=data.get(str(s))
        issues=[]
        if not isinstance(a,list): issues.append("missing")
        else:
            if len(a)!=n+1: issues.append(f"count:{len(a)-1}!={n}")
            if any(not isinstance(x,(int,float)) for x in a): issues.append("nonnumeric")
            else:
                gaps=[b-x for x,b in zip(a,a[1:])]
                if any(g<=0 for g in gaps): issues.append("nonmonotonic")
                if any(g>240 for g in gaps): issues.append("gap>240s")
        rows.append((s,n,len(a)-1 if isinstance(a,list) else 0,max([b-x for x,b in zip(a,a[1:])],default=0) if isinstance(a,list) and all(isinstance(x,(int,float)) for x in a) else "", ";".join(issues) or "count/monotonic pass only"))
    with open("mulla_audit.csv","w",newline="",encoding="utf-8-sig") as f:
        w=csv.writer(f);w.writerow(["surah","expected_ayahs","actual_intervals","largest_gap_seconds","status"]);w.writerows(rows)
    print("Created mulla_audit.csv. Passing count/monotonic checks does NOT certify audio alignment.")
if __name__=="__main__": main()
