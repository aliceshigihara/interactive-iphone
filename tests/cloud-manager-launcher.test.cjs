const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
test('cloud manager launcher catches import errors and restores button',async()=>{
  const html=fs.readFileSync(path.join(root,'editor.html'),'utf8');
  assert.match(html,/data-open-fably-cloud/);
  assert.match(html,/cloud-manager-launcher\.js\?v=1\.25\.3/);
  let handler, alerted=false;const status={};const button={disabled:false};
  const source=fs.readFileSync(path.join(root,'js/cloud-manager-launcher.js'),'utf8').replace('import(moduleUrl)','load(moduleUrl)');
  vm.runInNewContext(source,{URL,document:{currentScript:{src:'https://example.com/js/cloud-manager-launcher.js'},addEventListener:(type,fn,capture)=>{assert.equal(type,'click');assert.equal(capture,true);handler=fn},querySelector:()=>null,getElementById:()=>status},window:{},console:{error(){}},alert:()=>{alerted=true},load:async url=>{assert.equal(url,'https://example.com/js/cloud-manager.mjs?v=1.25.3');throw Error('test failure')}});
  await handler({target:{closest:()=>button},preventDefault(){},stopPropagation(){}});
  assert.equal(button.disabled,false);assert.equal(alerted,true);assert.match(status.textContent,/Could not open/);
});
test('cloud manager launcher opens module and ignores unrelated clicks',async()=>{
  let handler,opened=0;const button={};const source=fs.readFileSync(path.join(root,'js/cloud-manager-launcher.js'),'utf8').replace('import(moduleUrl)','load(moduleUrl)');
  vm.runInNewContext(source,{URL,document:{currentScript:{src:'https://example.com/js/cloud-manager-launcher.js'},addEventListener:(t,f)=>{handler=f},querySelector:()=>null},load:async()=>({openCloudManager:async()=>{opened++}})});
  await handler({target:{closest:()=>null}});assert.equal(opened,0);
  await handler({target:{closest:()=>button},preventDefault(){},stopPropagation(){}});assert.equal(opened,1);assert.equal(button.disabled,false);
});
