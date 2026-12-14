import json,sys
t=json.load(open(sys.argv[1]));q=json.load(open("muhammad_ali_al_mulla_quran_full_words.json"))["surahs"]
bad=[s for s in range(1,115) if str(s) not in t or len(t[str(s)])!=q[s-1]["total_ayahs"]+1 or any(b<=a for a,b in zip(t[str(s)],t[str(s)][1:]))]
print("سور ناقصة أو غير صحيحة:",bad or "لا يوجد")
