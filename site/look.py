import asyncio
from playwright.async_api import async_playwright
B='http://127.0.0.1:8778'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        for n,u in [('e1-home','/'),('e2-about','/about'),('e3-privacy','/privacy'),('e4-plan','/plan')]:
            await pg.goto(B+u,wait_until='networkidle'); await pg.wait_for_timeout(1500)
            await pg.screenshot(path='/tmp/cdtest/'+n+'.png')
        h=await pg.goto(B+'/'); await pg.wait_for_timeout(1400)
        fold=await pg.evaluate("""()=>{
          const vh=window.innerHeight, out=[];
          for (const sel of ['.mast__title','#count','#box-office','.strip']) {
            const el=document.querySelector(sel);
            out.push(sel+': '+(el?(el.getBoundingClientRect().top<vh?'in view':'below fold'):'missing'));
          }
          return out.join(' | ');
        }""")
        print('above the fold —',fold)
        print('errors:',errs[:2] or 'none')
        await b.close()
asyncio.run(main())
