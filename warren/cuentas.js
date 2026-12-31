/* Las matemáticas de Warren. Funciones sueltas, sin texto: cuotas, tasas, orden de pago de las deudas, metas, CDT y sueldo neto. */
(function (raiz) {
  'use strict';
  const C = raiz.CifrasFinanzas || (typeof require !== 'undefined' ? require('./cifras.js') : null);
  const mvDe = ea => Math.pow(1 + ea, 1 / 12) - 1, eaDe = mv => Math.pow(1 + mv, 12) - 1;
  const cuota = (p, mv, n) => mv > 1e-9 ? p * mv / (1 - Math.pow(1 + mv, -n)) : p / n;
  function tasaDe(p, c, n) { // la tasa mensual que hace que p se pague con n cuotas de c
    if (c * n <= p * 1.0005) return 0; let a = 0, b = 1; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (cuota(p, m, n) > c) b = m; else a = m; } return (a + b) / 2;
  }
  const meses = (p, mv, c) => { if (c <= p * mv) return Infinity; return mv > 1e-9 ? -Math.log(1 - p * mv / c) / Math.log(1 + mv) : p / c; };
  /* Paga varias deudas mes a mes. orden: 'cara' (la tasa más alta primero) o 'chica' (el saldo más pequeño primero) */
  function plan(deudas, extra, orden) {
    const l = deudas.map((d, i) => ({i, s: d.saldo, mv: d.mv || 0, c: d.cuota})), tot = l.reduce((a, d) => a + d.c, 0) + (extra || 0), sale = []; let m = 0, int = 0;
    const pr = orden === 'chica' ? (a, b) => a.s - b.s : (a, b) => b.mv - a.mv || a.s - b.s, libre = orden !== 'nada';
    while (l.some(d => d.s > .5) && m < 600) {
      m++; let bolsa = tot;
      for (const d of l) if (d.s > .5) { const x = d.s * d.mv; int += x; d.s += x; }
      if (!libre) { for (const d of l) if (d.s > .5) { d.s -= Math.min(d.s, d.c); if (d.s <= .5) sale.push({i: d.i, m}); } continue; }
      for (const d of l) if (d.s > .5) { const p = Math.min(d.s, d.c, bolsa); d.s -= p; bolsa -= p; }
      for (const d of l.filter(d => d.s > .5).sort(pr)) { const p = Math.min(d.s, bolsa); d.s -= p; bolsa -= p; if (bolsa <= .5) break; }
      for (const d of l) if (d.s <= .5 && !sale.some(x => x.i === d.i)) sale.push({i: d.i, m});
    }
    return {meses: m >= 600 ? Infinity : m, intereses: int, sale};
  }
  const aporte = (meta, tiene, n, mv) => { const f = Math.pow(1 + (mv || 0), n), falta = meta - (tiene || 0) * f; return falta <= 0 ? 0 : mv > 1e-9 ? falta * mv / (f - 1) : falta / n; };
  /* Un CDT: lo que rinde, lo que le retienen (4 % del rendimiento) y lo que queda después de la inflación */
  function cdt(p, ea, dias, inflacion) { const g = p * (Math.pow(1 + ea, dias / 365) - 1), r = g * .04, neto = g - r, real = (p + neto) / Math.pow(1 + (inflacion || 0), dias / 365) - p; return {gana: g, retencion: r, neto, final: p + neto, real}; }
  const tramo = (l, x) => l.find(([t]) => x <= t)[1];
  /* Sueldo neto de un empleado. La retención es la de quien no tiene más deducciones: la de nómina puede ser menor */
  function sueldo(bruto, ahora) {
    const c = C.de(ahora), v = bruto / c.smmlv, tope = Math.min(bruto, 25 * c.smmlv), ts = tramo(c.salud, v), salud = tope * ts, pension = tope * .04, fondo = v >= 4 ? tope * (v >= 20 ? .02 : v >= 19 ? .018 : v >= 18 ? .016 : v >= 17 ? .014 : v >= 16 ? .012 : .01) : 0, aux = v <= 2 ? c.aux : 0;
    const libre = bruto - salud - pension - fondo, base = (libre - Math.min(libre * .25, c.exento * c.uvt)) / c.uvt; let ret = 0, a = 0;
    for (const [t, p] of c.retencion) { if (base > a) ret += (Math.min(base, t) - a) * p; a = t; if (base <= t) break; }
    ret *= c.uvt; return {ano: c.ano, bruto, aux, salud, tasaSalud: ts, pension, fondo, retencion: ret, neto: bruto + aux - salud - pension - fondo - ret};
  }
  /* Independiente: cotiza sobre el 40 % de lo que recibe, con mínimo de un salario mínimo */
  function independiente(ingreso, ahora) { const c = C.de(ahora), base = Math.min(25 * c.smmlv, Math.max(ingreso * .4, c.smmlv)), salud = base * .125, pension = base * .16, arl = base * .00522, fondo = base >= 4 * c.smmlv ? base * .01 : 0; return {ano: c.ano, ingreso, base, minimo: ingreso * .4 < c.smmlv, salud, pension, arl, fondo, total: salud + pension + arl + fondo, neto: ingreso - salud - pension - arl - fondo}; }
  /* Lo que un independiente debería apartar para la renta: la misma tabla de retención de los empleados, después de seguridad social */
  function apartaRenta(ingreso, ahora) { const c = C.de(ahora), libre = ingreso - independiente(ingreso, ahora).total, base = (libre - Math.min(libre * .25, c.exento * c.uvt)) / c.uvt; let r = 0, a = 0; for (const [t, p] of c.retencion) { if (base > a) r += (Math.min(base, t) - a) * p; a = t; if (base <= t) break; } return r * c.uvt; }
  /* La liquidación de un contrato, con meses de 30 días como en nómina. Código Sustantivo del Trabajo: cesantías (249), prima (306), vacaciones (186 y 189) e indemnización (64) */
  const dias360 = (a, b) => { const x = new Date(a), y = new Date(b), fin = new Date(b + 864e5).getUTCDate() === 1, d1 = Math.min(30, x.getUTCDate()), d2 = fin ? 30 : Math.min(30, y.getUTCDate()); return Math.max(0, (y.getUTCFullYear() - x.getUTCFullYear()) * 360 + (y.getUTCMonth() - x.getUTCMonth()) * 30 + d2 - d1 + 1); };
  function liquidacion({bruto, desde, hasta, vac, despido, fijo, resta}) {
    const f = new Date(hasta), A = f.getUTCFullYear(), c = C.de(hasta + 432e5), aux = bruto <= 2 * c.smmlv ? c.aux : 0, base = bruto + aux, enero = Date.UTC(A, 0, 1), sem = Date.UTC(A, f.getUTCMonth() < 6 ? 0 : 6, 1), dt = dias360(desde, hasta), dc = dias360(Math.max(desde, enero), hasta), ds = dias360(Math.max(desde, sem), hasta), cesantias = base * dc / 360, intereses = cesantias * dc * .12 / 360, prima = base * ds / 360;
    let previas = 0, intPrevias = 0; if (desde < enero && hasta < Date.UTC(A, 1, 15)) { const p = C.de(enero - 432e5), db = dias360(Math.max(desde, Date.UTC(A - 1, 0, 1)), enero - 864e5); previas = (bruto + (bruto <= 2 * p.smmlv ? p.aux : 0)) * db / 360; if (hasta <= Date.UTC(A, 0, 31)) intPrevias = previas * db * .12 / 360; } // las del año anterior se consignan hasta el 14 de febrero
    const diasVac = Math.max(0, dt * 15 / 360 - (vac || 0)), vacaciones = bruto / 30 * diasVac, dia = bruto / 30, diasInd = !despido ? 0 : fijo ? Math.max(0, (resta || 0) * 30) : bruto < 10 * c.smmlv ? 30 + Math.max(0, dt - 360) / 360 * 20 : 20 + Math.max(0, dt - 360) / 360 * 15, indemnizacion = dia * diasInd;
    return {ano: A, dt, aux, base, cesantias, intereses, previas, intPrevias, prima, diasVac, vacaciones, diasInd, indemnizacion, total: cesantias + intereses + previas + intPrevias + prima + vacaciones + indemnizacion};
  }
  /* Pensionado: 4 % para salud con una mesada de un mínimo, 10 % hasta tres y 12 % de ahí en adelante; y el fondo de solidaridad desde diez */
  function pensionado(mesada, ahora) { const c = C.de(ahora), v = mesada / c.smmlv, ts = v <= 1.001 ? .04 : v <= 3 ? .1 : .12, salud = mesada * ts, fondo = v > 20 ? mesada * .02 : v > 10 ? mesada * .01 : 0; return {ano: c.ano, mesada, tasaSalud: ts, salud, fondo, neto: mesada - salud - fondo}; }
  const Cuentas = {mvDe, eaDe, cuota, tasaDe, meses, plan, aporte, cdt, sueldo, independiente, apartaRenta, liquidacion, dias360, pensionado};
  raiz.Cuentas = Cuentas;
  if (typeof module !== 'undefined' && module.exports) module.exports = Cuentas;
})(typeof globalThis !== 'undefined' ? globalThis : this);
