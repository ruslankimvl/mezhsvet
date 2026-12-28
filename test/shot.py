import asyncio,sys,json
from playwright.async_api import async_playwright
async def page(p,w,h,touch=False,port=8790):
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server'])
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1)
    g=await c.new_page();g.on('console',lambda m:print('LOG',m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None);g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    await g.add_init_script("window.TEST=1");await g.goto(f'http://127.0.0.1:{port}/');await g.wait_for_function('window.ready',timeout=90000);return b,c,g
