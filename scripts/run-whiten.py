"""Run the whitening batch across several shards in parallel.

The box is an i7-7500U with two physical cores, and the BiRefNet graph is
sequential-bound: one process with four threads only reaches about one core,
while four processes with one thread each use the machine far better
(measured 32.8s per image against 57.1s for a single four thread process).
"""
import os
import shutil
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "scripts", "whiten-images.py")
ENV = dict(os.environ)
ENV["NUMBA_CACHE_DIR"] = os.path.join(ROOT, "data", "numba_cache")


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "data", "v6final")
    shards = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    threads = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    model = sys.argv[4] if len(sys.argv) > 4 else "birefnet-general-lite"
    extra = sys.argv[5:]

    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out, exist_ok=True)

    t0 = time.time()
    procs = []
    for s in range(shards):
        cmd = [sys.executable, SCRIPT, "--out", out, "--threads", str(threads),
               "--shard", str(s), "--shards", str(shards), "--model", model] + extra
        procs.append(subprocess.Popen(cmd, env=ENV, cwd=ROOT))
    rc = 0
    for p in procs:
        rc |= p.wait()
    n = len(os.listdir(out))
    print(f"\n{shards} shards x {threads} threads: {time.time() - t0:.0f}s, "
          f"{n} files in {out} (rc={rc})", flush=True)


if __name__ == "__main__":
    main()
