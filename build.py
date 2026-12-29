"""Build the public MATH 698 archive locally with Python 3.10 or newer."""

from hashlib import sha256
from html import escape
from io import BytesIO
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from src.book import wordpress
from src.wordpress import for_site
from src.editor import spring_script
from src.course import (BASE, LINKS, ROOT, TITLE, COMPANION, ZIP_NAME, check_inputs,
                        data_uri, read, template)
from src.notebook import notebook

OUTPUT = ROOT / "build"


def package(members):
    """Keep paths, order, file dates and permissions independent of the checkout."""
    buffer = BytesIO()
    with ZipFile(buffer, "w", compression=ZIP_DEFLATED) as archive:
        for name, data in members.items():
            info = ZipInfo(name, date_time=(2026, 12, 27, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    return buffer.getvalue()


def archive_block(course_zip):
    return template(
        "archive", ebook=escape(LINKS["ebook"]), repo=escape(LINKS["repository"]),
        download=ZIP_NAME, payload=data_uri("application/zip", course_zip),
        controls=read("templates/code-panel.html").rstrip(),
        css=read("web/editor.css").replace("#vos-la", "#vos-spring-lab") + "\n" + read("web/archive.css"),
        script=read("web/archive.js") + "\n" + spring_script(),
    )


def main():
    check_inputs()
    nb = notebook().encode("ascii")
    wl = COMPANION.encode("ascii")
    wp = wordpress(nb, wl)
    standalone = (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
        '<meta name="author" content="Vignon S. Oussa in collaboration with Emma Williams">\n'
        f'<title>{TITLE} · Vignon S. Oussa</title></head><body>\n{wp}</body></html>\n'
    )
    files = {BASE + ".html": standalone.encode(), BASE + ".nb": nb, BASE + ".wl": wl}
    files[ZIP_NAME] = package(files)
    checksums = "".join(f"{sha256(data).hexdigest()}  {name}\n" for name, data in files.items())
    files["SHA256SUMS"] = checksums.encode("ascii")
    files["reader-block.html"] = wp.encode()
    files["wordpress.html"] = for_site(wp, (ROOT / "assets/autumn-web.mp4").read_bytes()).encode()
    files["spring-archive.html"] = archive_block(files[ZIP_NAME]).encode()
    OUTPUT.mkdir(exist_ok=True)
    for name, data in files.items():
        (OUTPUT / name).write_bytes(data)
        print(f"{name:43} {len(data):>7} bytes")


if __name__ == "__main__":
    main()
