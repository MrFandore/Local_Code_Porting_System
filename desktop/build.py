import zipfile,tarfile,io,urllib.request
from pathlib import Path
def fetch(pkg):
    if pkg=='web':
        url='https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
        with zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url,timeout=35).read())) as z:
            for p in z.namelist():
                if p in ['lib/net462/Microsoft.Web.WebView2.WinForms.dll','lib/net462/Microsoft.Web.WebView2.Core.dll','runtimes/win-x64/native/WebView2Loader.dll'] or 'license' in p.lower() and p.lower().endswith(('.txt','.md')):
                    print(p);Path(cache,Path(p).name).write_bytes(z.read(p))
    else:
        v={'xterm':'5.5.0','addon-fit':'0.10.0'}[pkg]
        url=f'https://registry.npmjs.org/@xterm/{pkg}/-/{pkg}-{v}.tgz'
        with tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(url,timeout=30).read()),mode='r:gz') as z:
            for p in z.getnames():
                if p in ['package/lib/'+pkg+'.js','package/css/xterm.css','package/LICENSE']:
                    print(p);Path(cache,Path(p).name if not p.endswith('LICENSE') else pkg+'.LICENSE').write_bytes(z.extractfile(p).read())

import subprocess
import shutil
import os

desktop = Path(__file__).resolve().parent
root = desktop.parent
cache = root/'build'/'desktop'
output = root/'dist'/'Portkit'
cache.mkdir(parents=True, exist_ok=True)
output.mkdir(parents=True, exist_ok=True)
for name, asset in [('web','WebView2Loader.dll'),('xterm','xterm.js'),('addon-fit','addon-fit.js')]:
    if not (cache/asset).exists():
        fetch(name)
for file in cache.iterdir():
    if file.suffix.lower() in ('.dll','.license','.txt'):
        shutil.copyfile(file,output/file.name)

static = root/'portkit'/'static'
def read(path):
    return path.read_text('utf8')
def script(src):
    return '<script>'+src+'\n</script>'

html = read(static/'index.html')
css = '\n'.join(read(path) for path in [cache/'xterm.css',static/'fonts.css',static/'style.css'])
html = html.replace('<link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/style.css">',
    """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><style>"""+css+'</style>')
html = html.replace('<script src="/boot.js"></script>',script(read(static/'boot.js').split('try{')[0]+
    "pref='__NATIVE_PREF__';document.body.classList.toggle('light',pref==='light'||pref==='system'&&sysTheme.matches);"))
html = html.replace('<button id="commands"', """<button id="cmdTab">CMD</button>
<span id="cmdHint" hidden>Windows · реальные команды</span>
<button id="endCmd" class="flat right" hidden title="Закрыть CMD" data-i="close"></button>
<button id="commands" """).replace('<div id="linesLog"', '<div id="cmdView" hidden></div><div id="linesLog"')
html = html.replace('<script src="/art.js"></script>',script(read(static/'art.js'))+
    script(read(cache/'xterm.js'))+script(read(cache/'addon-fit.js')))
app = read(static/'app.js').replace('const bridge=false;', 'const bridge=window.chrome.webview;')
app = app.replace("fetch('/","desktopFetch('/").replace("try{localStorage.setItem('portkit-theme',pref)}catch{}", "bridge.postMessage('theme:'+pref);")
app = app.replace('document.onkeydown=e=>{',"document.onkeydown=e=>{if($('cmdView').contains(e.target))return;")
app = app.replace('setTheme(pref);',read(desktop/'api.js')+'\n'+read(desktop/'terminal.js')+'\nsetTheme(pref);')
app = app.replace('remove(\'changing\');draw();','remove(\'changing\');draw();terminalTheme();')
html = html.replace('<script src="/app.js"></script>',script(app))
(cache/'native.html').write_text(html,'utf8')
shutil.copyfile(static/'LICENSES.txt',output/'assets.txt')
shutil.copyfile(desktop/"README.md",output/"README.md")
compiler=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
subprocess.run([compiler,'/nologo','/optimize+','/platform:x64','/target:winexe',
    '/resource:native.html,app','/reference:Microsoft.Web.WebView2.Core.dll,Microsoft.Web.WebView2.WinForms.dll',
    '/out:'+str(output/'Portkit.exe'),desktop/'ConsoleSession.cs',desktop/'Portkit.cs'],cwd=cache,check=True)
print(output)
