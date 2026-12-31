/* Las cifras oficiales que usa Warren. Las del año se cambian cada enero; las del mes, cuando las publica la Superintendencia
   Financiera, el DANE o el Banco de la República. Se actualizan aquí y en ningún otro lugar.

   · Salario mínimo y auxilio de transporte 2027: Decretos 1985 y 1986 de 2026. UVT 2027: Resolución DIAN 000045 de 2026.
   · Aportes a salud, retención por salarios y tope de ingresos para declarar: Ley 2646 de 2026, desde el 1 de enero de 2027.
   · Aporte a salud de los pensionados: Ley 100 de 1993 (art. 204) y Ley 2294 de 2023. Se calcula en cuentas.js.
   · Horas extras y recargos: Código Sustantivo del Trabajo, Ley 2101 de 2021 (42 horas a la semana, 210 al mes) y Ley 2466 de 2025
     (noche desde las 7 p. m.; domingos y festivos, 90 % hasta el 30 de junio de 2027 y 100 % desde el 1 de julio).
   · Usura de enero de 2027: certificación de la Superintendencia Financiera (consumo y ordinario).
   · Inflación anual a noviembre de 2026: DANE. Tasa de intervención y CDT a 360 días: Banco de la República, diciembre de 2026. */
(function (raiz) {
  'use strict';
  const X = raiz.Texto || (typeof require !== 'undefined' ? require('../motor/texto.js') : null);
  const ANOS = {
    2026: {smmlv: 1750905, aux: 249095, uvt: 52374, renta: 1400, salud: [[Infinity, .04]], retencion: [[95, 0], [150, .19], [360, .28], [640, .33], [945, .35], [2300, .37], [Infinity, .39]], exento: 790 / 12},
    2027: {smmlv: 1927746, aux: 294254, uvt: 55673, renta: 1040, salud: [[3, .04], [4, .045], [10, .055], [20, .06], [25, .065], [Infinity, .065]], retencion: [[65, 0], [95, .09], [150, .19], [360, .28], [640, .33], [945, .35], [2300, .37], [Infinity, .39]], exento: 630 / 12}
  };
  const ULTIMO = 2027, MES = {usura: .2840, usuraMes: 'enero de 2027', inflacion: .0662, inflacionMes: 'noviembre de 2026', cdt: .1268, cdtMes: 'diciembre de 2026', banrep: .125};
  function de(ahora) { const a = X.enBogota(ahora || Date.now()).getUTCFullYear(), ano = ANOS[a] ? a : a < 2026 ? 2026 : ULTIMO; return {ano, ...ANOS[ano], ...MES}; }
  /* Lo que se declara este año es lo del año anterior */
  function renta(ahora) { const a = X.enBogota(ahora || Date.now()).getUTCFullYear(), g = Math.min(ULTIMO, Math.max(2026, a - 1)), x = ANOS[g]; return {gravable: g, presenta: g + 1, ingresos: x.renta * x.uvt, patrimonio: 4500 * x.uvt, consumos: 1400 * x.uvt}; }
  const Cifras = {ANOS, MES, de, renta, FOGAFIN: 5e7, HORAS_MES: 210, dominical: ahora => (ahora || Date.now()) < Date.UTC(2027, 6, 1, 5) ? .9 : 1, exento4x1000: ahora => 350 * de(ahora).uvt};
  raiz.CifrasFinanzas = Cifras;
  if (typeof module !== 'undefined' && module.exports) module.exports = Cifras;
})(typeof globalThis !== 'undefined' ? globalThis : this);
