/* Gemini: pone la voz, escucha los audios y lee las fotos. Si falla o no hay clave, responden las reglas. */
'use strict';
const OYE = 'Transcribe al español esta nota de voz, tal como la dijo la persona. Escribe las cifras en números («dos millones y medio» es «2,5 millones»). Devuelve solo la transcripción. Si no se entiende o no hay voz, responde NADA.';
function crear(E, pide) {
  if (!E.GEMINI_API_KEY) return null;
  const api = E.GEMINI_API || 'https://generativelanguage.googleapis.com/v1beta', modelo = E.MODELO || 'gemini-3.5-flash-lite';
  async function llama(cuerpo, ms) { // null si no contestó a tiempo o contestó mal
    try {
      const r = await pide(`${api}/models/${modelo}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': E.GEMINI_API_KEY}, body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(ms)});
      if (!r.ok) { console.error(JSON.stringify({que: 'ia', codigo: r.status})); return null; }
      const j = await r.json(), c = (j.candidates || [])[0]; return ((c && c.content && c.content.parts) || []).map(p => p.text || '').join('').trim() || null;
    } catch (e) { console.error(JSON.stringify({que: 'ia', error: e.name})); return null; }
  }
  const nada = t => !t || /^\W*nada\W*$/i.test(t) ? '' : t;
  return {
    voz: ({sistema, usuario, json}) => llama({systemInstruction: {parts: [{text: sistema}]}, contents: [{role: 'user', parts: [{text: usuario}]}], generationConfig: {temperature: .6, maxOutputTokens: 900, ...(json ? {responseMimeType: 'application/json'} : {})}}, 9000),
    mira: async (archivo, pregunta) => nada(await llama({contents: [{role: 'user', parts: [{inlineData: {mimeType: archivo.tipo || 'image/jpeg', data: archivo.datos}}, {text: pregunta}]}], generationConfig: {temperature: 0, maxOutputTokens: 500}}, 15000)),
    oye: async archivo => nada(await llama({contents: [{role: 'user', parts: [{inlineData: {mimeType: archivo.tipo || 'audio/ogg', data: archivo.datos}}, {text: OYE}]}], generationConfig: {temperature: 0, maxOutputTokens: 800}}, 15000))
  };
}
module.exports = {crear};
