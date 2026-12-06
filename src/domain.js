export const DEFAULT_PREMISES = Object.freeze({ baseCommission: 40000, futureCommission: 50000, stockCommission: 50000 });
const SCALE = 1000000n;
export function roundDivide(numerator, denominator) {
  const n = BigInt(numerator), d = BigInt(denominator);
  if (d <= 0n) throw new Error('Divisor inválido.');
  const value = n < 0n ? -((-n + d / 2n) / d) : (n + d / 2n) / d;
  const result = Number(value);
  if (!Number.isSafeInteger(result)) throw new Error('Valor fora do limite de precisão.');
  return result;
}
function decimalInteger(value, places) {
  if (value === null || value === undefined || value === '') return null;
  let text = String(value).trim();
  if (/e/i.test(text) && Number.isFinite(Number(text))) text = Number(text).toFixed(10);
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) throw new Error('Número inválido: ' + text);
  const negative = text.startsWith('-');text = text.replace(/^[+-]/, '');
  const [whole, fraction = ''] = text.split('.');
  let result = BigInt(whole) * 10n ** BigInt(places) + BigInt((fraction + '0'.repeat(places)).slice(0, places));
  if (Number(fraction[places] || 0) >= 5) result++;
  if (negative) result = -result;
  const number = Number(result);
  if (!Number.isSafeInteger(number)) throw new Error('Valor fora do limite de precisão.');
  return number;
}
export function cents(value) {
  if (typeof value === 'string') {
    let text = value.trim().replace(/R\$|\s/g, '');
    if (text.includes(',')) text = text.replace(/\./g, '').replace(',', '.');
    return decimalInteger(text, 2);
  }
  return decimalInteger(value, 2);
}
export function parseMoneyInput(value) {
  const text = String(value ?? '').trim().replace(/R\$|\s/g, '');
  if (!text) return 0;
  return decimalInteger(text.replace(/\./g, '').replace(',', '.'), 2) ?? 0;
}
export function rate(value, percent = false) {
  if (value === null || value === undefined || value === '') return 0;
  let text = String(value).trim().replace('%', '');
  if (text.includes(',')) text = text.replace(/\./g, '').replace(',', '.');
  const result = decimalInteger(text, percent ? 4 : 6);
  if (result < 0 || result > 1000000) throw new Error('Percentual fora do intervalo de 0 a 100%.');
  return result;
}
export function multiplyRate(amount, partsPerMillion) {
  if (amount === null) return null;
  return roundDivide(BigInt(amount) * BigInt(partsPerMillion), SCALE);
}
export function ratioAmount(amount, numerator, denominator) {
  if (amount === null || numerator === null || !denominator) return null;
  return roundDivide(BigInt(amount) * BigInt(numerator), BigInt(denominator));
}
export function perSquareMeter(amount, area) {
  if (amount === null || !area) return null;
  return roundDivide(BigInt(amount) * 10000n, BigInt(Math.round(area * 10000)));
}
export function percentage(delta, reference) {
  return delta === null || !reference ? null : roundDivide(BigInt(delta) * 1000000n, BigInt(reference)) / 10000;
}
export function normalizeUnit(source, premises = DEFAULT_PREMISES) {
  const u = { ...source };
  const sold = u.status === 'sold';
  u.group = u.group || (sold ? 'sold' : 'stock');
  u.fat = u.fat ?? 0;u.commission = u.commission ?? 0;u.prize = u.prize ?? 0;
  if (!Object.hasOwn(u,'saleTableNominal')) u.saleTableNominal=u.tableNominal;
  if (!Object.hasOwn(u,'saleTableVpl')) u.saleTableVpl=u.tableVpl;
  const actualRate = u.commissionRate ?? (u.nominal > 0 ? roundDivide(BigInt(u.commission + u.prize) * SCALE, BigInt(u.nominal)) : 0);
  u.stockBP = multiplyRate(u.tableNominal, 1000000 - u.fat + premises.futureCommission - premises.baseCommission);
  u.stockBPVpl = ratioAmount(u.stockBP, u.tableVpl, u.tableNominal);
  u.bpNominal = multiplyRate(u.saleTableNominal, 1000000 - (u.saleFat ?? u.fat) + actualRate - premises.baseCommission);
  u.bpVpl = ratioAmount(u.bpNominal, u.saleTableVpl, u.saleTableNominal);
  u.realNominal = sold && u.group !== 'pending' && u.bpNominal !== null ? u.nominal - u.bpNominal : null;
  u.real = sold && u.group !== 'pending' && u.vpl !== null && u.bpVpl !== null ? u.vpl - u.bpVpl : null;
  u.reference = u.bpVpl;u.result = percentage(u.real, u.bpVpl);
  const tableVpl = u.saleTableVpl;
  u.vweb = sold && tableVpl && u.vpl !== null ? percentage(u.vpl - tableVpl, tableVpl) : null;
  return u;
}
export function aggregateUnits(list) {
  const sold = list.filter(u => u.status === 'sold' && u.group !== 'pending');
  const stock = list.filter(u => u.status !== 'sold' && u.status !== 'permutante' && u.group !== 'permutante' && u.group !== 'pending');
  const sum = (rows, key) => rows.some(u => u[key] === null) ? null : rows.reduce((total, u) => total + (u[key] ?? 0), 0);
  const soldNom=sum(sold,'nominal'),soldVpl=sum(sold,'vpl'),soldBP=sum(sold,'bpNominal'),soldBPVpl=sum(sold,'bpVpl'),stockBP=sum(stock,'stockBP'),stockBPVpl=sum(stock,'stockBPVpl');
  const refNom=soldBP+stockBP,refVpl=soldBPVpl===null||stockBPVpl===null?null:soldBPVpl+stockBPVpl;
  const realNom=soldNom-soldBP,realVpl=soldVpl===null||soldBPVpl===null?null:soldVpl-soldBPVpl;
  return {list,sold,stock,soldNom,soldVpl,soldBP,soldBPVpl,stockBP,stockBPVpl,stockNom:sum(stock,'tableNominal'),areaSold:sold.reduce((s,u)=>s+u.area,0),areaStock:stock.reduce((s,u)=>s+u.area,0),costSold:sold.reduce((s,u)=>s+u.commission+u.prize,0),refNom,refVpl,realNom,realVpl,nominalRate:percentage(realNom,refNom),vplRate:percentage(realVpl,refVpl),pending:list.filter(u=>u.group==='pending').length};
}
export function simulate(unit, input, premises = DEFAULT_PREMISES) {
  if (!unit || unit.status === 'sold') throw new Error('Selecione uma unidade de estoque.');
  const nominal = input.nominal, vpl = input.vpl, prize = input.prize || 0;
  for (const amount of [nominal, vpl, prize]) if (!Number.isSafeInteger(amount) || amount < 0) throw new Error('Valores da proposta inválidos.');
  const commission = multiplyRate(nominal,input.commissionRate),cost=commission+prize;
  const costRate=nominal ? roundDivide(BigInt(cost)*SCALE,BigInt(nominal)) : input.commissionRate;
  const nominalRef=multiplyRate(unit.tableNominal,1000000-unit.fat+costRate-premises.baseCommission),vplRef=ratioAmount(nominalRef,unit.tableVpl,unit.tableNominal);
  const real=vplRef===null?null:vpl-vplRef;
  return {u:unit,nominal,vpl,commission,prize,cost,nominalRef,vplRef,real,result:percentage(real,vplRef)};
}
export function proposalImpact(total, p) {
  const rows=[['Nominal',total.realNom,total.refNom,p.nominal,p.nominalRef,p.u.stockBP],['VPL',total.realVpl,total.refVpl,p.vpl,p.vplRef,p.u.stockBPVpl]];
  return rows.map(([name,before,reference,proposal,bp,stockBP])=>{
    const impact=bp===null?null:proposal-bp,after=before===null||impact===null?null:before+impact,afterReference=reference===null||stockBP===null||bp===null?null:reference-stockBP+bp;
    return {name,before,reference,impact,after,afterReference,beforeRate:percentage(before,reference),afterRate:percentage(after,afterReference)};
  });
}
