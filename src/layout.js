export const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number(value)||0));
export const pepKey=value=>String(value??'').trim().toUpperCase();
export function migrateRows(layout,units,product){
 return layout.map(element=>({...element,rows:(element.rows||[]).map(row=>{
  const legacy=units.find(u=>u.product===product&&u.key===row.unitKey);
  const pep=String(row.pep??legacy?.pep??row.unitKey??'').trim();
  return{floor:Number(row.floor)||0,pep,kind:row.kind==='permutante'?'permutante':'unit'};
 })}));
}
export function resolveRow(row,units,product){
 if(row.kind==='permutante')return null;
 return units.find(u=>u.product===product&&pepKey(u.pep)===pepKey(row.pep))||null;
}
export function pepTail(pep,characters=14){const text=String(pep||'');return text.length>characters?'…'+text.slice(-characters):text;}
export function mapAmount(cents,{signed=false,currency=false}={}){
 if(cents===null||cents===undefined)return '—';
 const value=cents/100,rounded=(Math.round(Math.abs(value))*(value<0?-1:1))||0;
 return(rounded>0&&signed?'+':'')+rounded.toLocaleString('pt-BR',currency?{style:'currency',currency:'BRL',minimumFractionDigits:0,maximumFractionDigits:0}:{maximumFractionDigits:0});
}
export function mapPercent(value){if(value===null||value===undefined)return '—';const rounded=(Math.round(Math.abs(value))*(value<0?-1:1))||0;return(rounded>0?'+':'')+rounded.toLocaleString('pt-BR',{maximumFractionDigits:0})+'%';}
export function frameSettings(value={}){return{zoom:clamp(value.zoom??1,.25,4),panX:clamp(value.panX??0,-100,100),panY:clamp(value.panY??0,-100,100),ratio:clamp(value.ratio??1.6,.5,3),background:/^#[0-9a-f]{6}$/i.test(value.background||'')?value.background:'#eef0e8'};}
// Layout coordinates are percentages of a fixed 1000-unit-wide composition.
export function objectBox(element,stageHeight){return{x:element.x*10,y:element.y*stageHeight/100,width:element.width,height:element.type==='label'?(element.height||26):(element.rows.length*(element.height||25)+22)};}
export function resizeBox(box,handle,dx,dy,bounds){
 let left=box.x,top=box.y,right=box.x+box.width,bottom=box.y+box.height;
 const minW=Math.min(bounds.width,70),minH=Math.min(bounds.height,bounds.minHeight||24);
 if(handle.includes('w'))left=clamp(left+dx,0,right-minW);
 if(handle.includes('e'))right=clamp(right+dx,left+minW,bounds.width);
 if(handle.includes('n'))top=clamp(top+dy,0,bottom-minH);
 if(handle.includes('s'))bottom=clamp(bottom+dy,top+minH,bounds.height);
 return{x:left,y:top,width:right-left,height:bottom-top};
}
