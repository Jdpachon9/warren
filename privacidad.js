/* El correo de contacto de la política de datos, si ya está en contacto.js */
{Pagina.contacto(); const c = (window.CONTACTO || {}).correo, s = document.querySelector('[data-correo]'); if (c) { s.hidden = false; const a = s.querySelector('a'); a.href = 'mailto:' + c; a.textContent = c; }}
