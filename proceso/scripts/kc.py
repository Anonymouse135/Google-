import json,subprocess,sys,time
out=[]
for sort,tm in [("view","all"),("date","all"),("view","month"),("view","week")]:
    cursor=None
    for page in range(8):
        url=f"https://kick.com/api/v2/channels/samulx/clips?sort={sort}&time={tm}"+(f"&cursor={cursor}" if cursor else "")
        r=subprocess.run(["curl","-s","-m","30","-A","Mozilla/5.0",url],capture_output=True,text=True)
        try: d=json.loads(r.stdout)
        except Exception: break
        for c in d.get("clips",[]):
            out.append((c["id"],c["title"],c.get("view_count") or c.get("views"),c.get("created_at","")[:10],c.get("duration"),c.get("clip_url")))
        cursor=d.get("nextCursor")
        if not cursor: break
        time.sleep(1)
seen={}
for o in out: seen[o[0]]=o
json.dump(list(seen.values()),open("clips_all.json","w"),ensure_ascii=False)
for o in sorted(seen.values(),key=lambda x:-(x[2] or 0)):
    print(o[2],o[3],"|",o[1])
