"""Fetch an Alibaba page through the Jina reader proxy (different egress IP).

Usage: python scripts/ali-fetch.py <url> <outfile> [--md]
"""
import subprocess, sys, os, time

JINA = "https://r.jina.ai/"


def fetch(url, out, mode="html", retries=4):
    headers = [
        "-H", "x-respond-with: " + mode,
        "-H", "x-no-cache: true",
        "-H", "x-timeout: 40",
        "-H", "x-return-format: html",
        "-H", "Accept: */*",
    ]
    for attempt in range(retries):
        cmd = [
            "curl.exe", "-sL", "--max-time", "90",
            "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        ] + headers + [JINA + url, "-o", out]
        r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=120)
        size = os.path.getsize(out) if os.path.exists(out) else 0
        txt = open(out, encoding="utf-8", errors="replace").read() if size else ""
        bad = ("punish" in txt[:20000]) or ("验证码" in txt[:5000]) or size < 2000
        print("attempt %d -> %d bytes %s" % (attempt + 1, size, "(retry)" if bad else "OK"))
        if not bad:
            return True
        time.sleep(4 + attempt * 4)
    return False


if __name__ == "__main__":
    url = sys.argv[1]
    out = sys.argv[2]
    mode = "markdown" if "--md" in sys.argv else "html"
    ok = fetch(url, out, mode)
    txt = open(out, encoding="utf-8", errors="replace").read()
    print("final:", len(txt), "chars | title:", txt[:200].replace("\n", " ")[:160])
    sys.exit(0 if ok else 1)
