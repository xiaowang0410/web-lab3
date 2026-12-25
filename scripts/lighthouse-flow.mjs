import { startFlow } from 'lighthouse';
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('evidence',{recursive:true});
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
try {
 const page=await browser.newPage();
 await page.setViewport({width:1365,height:768});
 await page.goto('http://127.0.0.1:4175/todos',{waitUntil:'networkidle0'});
 const flow=await startFlow(page,{name:'Todo V5.0 交互实测',configContext:{settingsOverrides:{formFactor:'desktop',throttlingMethod:'devtools',screenEmulation:{disabled:true},onlyCategories:['performance']}}});
 await flow.startTimespan({name:'输入任务及切换筛选'});
 await page.click('.app-header .primary');
 await page.waitForSelector('#todo-input');
 await page.type('#todo-input','test',{delay:120});
 await page.keyboard.press('Escape');
 await page.click('.tabs button:nth-child(3)');
 await new Promise(r=>setTimeout(r,800));
 await page.click('.tabs button:first-child');
 await new Promise(r=>setTimeout(r,800));
 await flow.endTimespan();
 const result=await flow.createFlowResult();
 writeFileSync('evidence/lighthouse-flow.json',JSON.stringify(result,null,2));
 writeFileSync('evidence/lighthouse-flow.html',await flow.generateReport());
 console.log('INP:',result.steps[0].lhr.audits['interaction-to-next-paint']);
} finally {await browser.close();}
