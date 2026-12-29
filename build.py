import os
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist")


def build():
    if os.path.exists(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST, exist_ok=True)

    shutil.copy2(os.path.join(ROOT, "index.html"), os.path.join(DIST, "index.html"))
    shutil.copytree(os.path.join(ROOT, "src"), os.path.join(DIST, "src"))

    print(f"Bundled Harpoon Theodolite into {DIST}")


if __name__ == "__main__":
    build()
