"""Keep the single-file reader intact through WordPress content filters."""

from base64 import b64encode
import re


def for_site(text, video):
    """Deliver the reviewed reader as a Custom HTML block with a web-sized film.

    A raw block this large can survive a save but disappear on the public page.
    Keep markup and script in separate UTF-8 payloads until the page loads.
    """
    start, rest = text.split('<script>')
    script, end = rest.split('</script>')
    style, article = start.split('</style>\n')
    prefix = '<div id="vos-la" class="la-book">'
    if not article.startswith(prefix) or not article.rstrip().endswith('</div>'):
        raise ValueError('Book wrapper changed')
    contents = article[len(prefix):].rstrip().removesuffix('</div>')
    script, count = re.subn(
        r'document\.getElementById\("la-film"\)\.src="data:video/mp4;base64,[a-zA-Z0-9+/=]+";',
        '', script,
    )
    if count != 1:
        raise ValueError('Expected one embedded cover film')
    mp4 = '"data:video/mp4;base64,' + b64encode(video).decode('ascii')
    html64 = b64encode(contents.encode()).decode('ascii')
    js64 = b64encode(script.encode()).decode('ascii')
    hint='<p style="padding:3em;font:18px/1.5 sans-serif">Linear Algebra with Mathematica · Loading the interactive edition. Enable JavaScript or <a href="https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/release/Linear_Algebra_Course.zip">download the course files</a>.</p>'
    loader=('(function(){function unpack(t){return new TextDecoder().decode(Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)}))}'
            'document.getElementById("vos-la").innerHTML=unpack("'+html64+'");\n'
            'document.getElementById("la-film").src='+mp4+'";\n'
            'var el=document.createElement("script");el.textContent=unpack("'+js64+'");document.body.appendChild(el)})();')
    return style+'</style>\n'+prefix+hint+'</div>\n<script>'+loader+'</script>'+end
