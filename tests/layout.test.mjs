import test from'node:test';import assert from'node:assert/strict';
import{migrateRows,resolveRow,pepTail,mapAmount,mapPercent,frameSettings,resizeBox,objectBox}from'../src/layout.js';
import{aggregateUnits,normalizeUnit}from'../src/domain.js';
test('PEP migration retains orphan links and never binds a different product',()=>{
 const units=[{key:'legacy-7',pep:'RJ.LONGO.000.0401',product:'A'},{key:'other',pep:'RJ.LONGO.000.0401',product:'B'}];
 const layout=migrateRows([{rows:[{floor:4,unitKey:'legacy-7'},{floor:3,pep:'MISSING'},{floor:2,kind:'permutante'}]}],units,'A');
 assert.equal(layout[0].rows[0].pep,units[0].pep);assert.equal(layout[0].rows[1].pep,'MISSING');assert.equal(resolveRow(layout[0].rows[1],units,'A'),null);assert.equal(resolveRow(layout[0].rows[0],units,'X'),null);assert.equal(resolveRow(layout[0].rows[2],units,'A'),null);assert.equal(pepTail(units[0].pep,8),'…000.0401');
});
test('map rounds only presentation and hides missing values',()=>{assert.equal(mapAmount(3956238,{signed:true}),'+39.562');assert.equal(mapAmount(-8341740),'-83.417');assert.equal(mapAmount(2018940),'20.189');assert.equal(mapPercent(1.7),'+2%');assert.equal(mapPercent(-.2),'0%');assert.equal(mapAmount(null),'—');});
test('resize preserves opposite edges and stays within the composition',()=>{
 const box={x:100,y:80,width:120,height:200},bounds={width:1000,height:600};
 assert.deepEqual(resizeBox(box,'nw',-50,-20,bounds),{x:50,y:60,width:170,height:220});
 assert.deepEqual(resizeBox(box,'se',900,900,bounds),{x:100,y:80,width:900,height:520});
 const collapsed=resizeBox(box,'nw',999,999,bounds);assert.equal(collapsed.x+collapsed.width,220);assert.equal(collapsed.y+collapsed.height,280);assert.ok(collapsed.width>=70);assert.ok(collapsed.height>=24);
 const element={x:10,y:20,width:120,height:30,type:'column',rows:[{},{}]};assert.deepEqual(objectBox(element,600),{x:100,y:120,width:120,height:82});
});
test('image frame settings sanitize persisted geometry and permit visible borders',()=>{assert.deepEqual(frameSettings({zoom:.5,panX:20,panY:-12,ratio:1.5,background:'#fafafa'}),{zoom:.5,panX:20,panY:-12,ratio:1.5,background:'#fafafa'});assert.equal(frameSettings({zoom:99,background:'url(secret)'}).zoom,4);assert.equal(frameSettings({background:'url(secret)'}).background,'#eef0e8');});
test('permutante does not enter commercial stock or financial totals',()=>{const unit=normalizeUnit({key:'x',status:'permutante',group:'permutante',tableNominal:100000,tableVpl:90000,nominal:0,vpl:null,area:100});const total=aggregateUnits([unit]);assert.equal(total.stock.length,0);assert.equal(total.stockNom,0);assert.equal(total.realNom,0);});
