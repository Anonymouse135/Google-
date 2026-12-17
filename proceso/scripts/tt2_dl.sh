cd /tmp/claude-0/s/981758925047/scratchpad/tt2
while read u; do
  id=$(basename "$u")
  [ -f "$id.wav" ] && continue
  timeout 120 yt-dlp -q -f "worst" -o "$id.%(ext)s" --write-info-json "$u" >/dev/null 2>&1
  f=$(ls $id.* 2>/dev/null | grep -v json | head -1)
  [ -n "$f" ] && ffmpeg -nostdin -loglevel error -i "$f" -vn -ac 1 -ar 16000 "$id.wav" && rm -f "$f"
done < urls.txt
echo TTDONE $(ls *.wav | wc -l)
