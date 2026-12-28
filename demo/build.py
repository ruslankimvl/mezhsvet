import base64,re,subprocess,os
r=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(r)
open('demo/entry.js','w').write("import './main.js';import '../public/client.js';")
subprocess.check_call(['npx','esbuild','demo/entry.js','--bundle','--minify','--format=iife','--alias:cloudflare:workers=./demo/stub.js','--outfile=demo/b.js','--log-level=warning'])
b=open('demo/b.js').read().replace('</script','<\\/script');css=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open('public/'+m[1],'rb').read()).decode()+')',open('public/style.css').read())
h=open('public/index.html').read()
h=re.sub(r'<link rel="icon".*?style.css">',lambda m:'<style>'+css+'</style>',h).replace('<script src="three.min.js"></script><script type="module" src="client.js"></script>','').replace('<title>Межсвет</title>','<title>Межсвет, пробная версия</title>')
h=h.replace('</body>',lambda:0) if 0 else h.replace('</body>','<script>'+open('public/three.min.js').read().replace('</script','<\\/script')+'</script><script>'+b+'</script></body>')
os.makedirs('demo/out',exist_ok=True);open('demo/out/index.html','w').write(h);print(len(h)//1024,'KB')
