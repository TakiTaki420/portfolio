"""shrink every scanned prop once, into props/"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; reset()
for n in sys.argv[1:]:
    try: prop(n); print("## ok", n, flush=True)
    except Exception as e: print("## BAD", n, repr(e)[:90], flush=True)
