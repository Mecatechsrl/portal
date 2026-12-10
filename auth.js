/* MECATECH · Portal de clientes · ingreso con Microsoft (código por email) y lectura de la carpeta del cliente */
window.MP = (() => {
  const C = window.PORTAL_CONFIG;
  const SCOPES = ['User.Read', 'Files.Read.All'];
  const GRAPH = 'https://graph.microsoft.com/v1.0';
  let app, cuenta, pdfs = {};

  class SinAcceso extends Error {}

  async function init() {
    app = new msal.PublicClientApplication({
      auth: { clientId: C.clientId, authority: 'https://login.microsoftonline.com/' + C.tenantId, redirectUri: location.origin + location.pathname.replace(/index\.html$/, '') },
      cache: { cacheLocation: 'localStorage' }
    });
    await app.initialize();
    const r = await app.handleRedirectPromise();
    cuenta = (r && r.account) || app.getAllAccounts()[0] || null;
    if (cuenta) app.setActiveAccount(cuenta);
    return cuenta;
  }

  const login = email => app.loginRedirect({ scopes: SCOPES, loginHint: email || undefined, prompt: 'select_account' });
  const logout = () => app.logoutRedirect({ account: cuenta, postLogoutRedirectUri: location.origin + location.pathname.replace(/index\.html$/, '') });

  async function token() {
    try { return (await app.acquireTokenSilent({ scopes: SCOPES, account: cuenta })).accessToken; }
    catch (e) { await app.acquireTokenRedirect({ scopes: SCOPES, account: cuenta }); throw new Error('Renovando la sesión…'); }
  }

  async function g(url) {
    const r = await fetch(url.startsWith('http') ? url : GRAPH + url, { headers: { Authorization: 'Bearer ' + (await token()) } });
    if (r.status === 401 || r.status === 403 || r.status === 404) throw new SinAcceso('sin permiso sobre la carpeta (' + r.status + ')');
    if (!r.ok) throw new Error('Error ' + r.status + ' al leer los datos');
    return r.json();
  }
  async function hijos(driveId, id) {
    let url = `/drives/${driveId}/items/${id}/children?$top=999`, out = [];
    while (url) { const j = await g(url); out = out.concat(j.value); url = j['@odata.nextLink']; }
    return out;
  }

  async function sha(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/=+$/, '').replace(/\//g, '_').replace(/\+/g, '-');

  function correos() {
    const c = cuenta.idTokenClaims || {};
    return [...new Set([cuenta.username, c.email, c.preferred_username, ...(c.emails || [])].filter(Boolean).map(x => x.trim().toLowerCase()))];
  }

  async function descifrar(v, mail) {
    if (!v.startsWith('enc:')) return [v];
    const raw = Uint8Array.from(atob(v.slice(4)), c => c.charCodeAt(0));
    const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mecatech-portal-clave|' + mail)), 'AES-GCM', false, ['decrypt']);
    const txt = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, k, raw.slice(12)));
    return JSON.parse(txt);
  }

  async function enlaces() {
    for (const m of correos()) { const v = C.clientes[await sha(m)]; if (v) return descifrar(v, m); }
    throw new SinAcceso('el usuario no tiene una carpeta asignada');
  }

  async function carpetasCliente() {
    const e = await enlaces();
    return e.filter(x => x && typeof x === 'object').map(x => ({ nombre: x.n, link: x.l }));
  }
  async function resolverLink(link) {
    const r = await fetch(`${GRAPH}/shares/u!${b64u(link)}/driveItem`, { headers: { Authorization: 'Bearer ' + (await token()), Prefer: 'redeemSharingLinkIfNecessary' } });
    if (!r.ok) throw new SinAcceso('sin permiso sobre la carpeta (' + r.status + ')');
    return r.json();
  }
  async function raizCompartida() {
    let ult;
    for (const x of await enlaces()) {
      const link = typeof x === 'object' ? x.l : x;
      try {
        const r = await fetch(`${GRAPH}/shares/u!${b64u(link)}/driveItem`, { headers: { Authorization: 'Bearer ' + (await token()), Prefer: 'redeemSharingLinkIfNecessary' } });
        if (r.ok) return r.json();
        ult = new SinAcceso('sin permiso sobre la carpeta (' + r.status + ')');
      } catch (e) { ult = e; }
    }
    throw ult || new SinAcceso('sin carpeta');
  }

  async function entradaAdmin() {
    const A = C.admins || {};
    for (const m of correos()) {
      const h = await sha(m);
      if (Array.isArray(A) ? A.includes(h) : A[h]) return { mail: m, v: Array.isArray(A) ? 'me' : A[h] };
    }
    return null;
  }
  const esAdmin = async () => !!(await entradaAdmin());
  async function clientesAdmin() {
    const e = await entradaAdmin();
    let lista;
    if (e.v === 'me') {
      const ruta = encodeURI(C.carpetaAdmin).replace(/#/g, '%23');
      lista = (await g(`/me/drive/root:/${ruta}:/children?$top=999&$select=id,name,folder,parentReference`)).value;
    } else {
      let raiz, ult;
      const ruta = encodeURI(C.carpetaAdmin).replace(/#/g, '%23');
      for (const link of await descifrar(e.v, e.mail)) {
        const url = link.startsWith('usuario:') ? `${GRAPH}/users/${encodeURIComponent(link.slice(8))}/drive/root:/${ruta}` : `${GRAPH}/shares/u!${b64u(link)}/driveItem`;
        const r = await fetch(url, { headers: { Authorization: 'Bearer ' + (await token()), Prefer: 'redeemSharingLinkIfNecessary' } });
        if (r.ok) { raiz = await r.json(); break; }
        ult = new SinAcceso('sin permiso sobre la carpeta del portal (' + r.status + ')');
      }
      if (!raiz) throw ult;
      lista = (await hijos(raiz.parentReference.driveId, raiz.id)).map(i => ({ ...i, parentReference: { driveId: raiz.parentReference.driveId } }));
    }
    return lista.filter(i => i.folder).map(i => ({ nombre: i.name, driveId: i.parentReference.driveId, id: i.id })).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  async function cargar(cli) {
    const raiz = cli ? (cli.link ? await resolverLink(cli.link) : { id: cli.id, parentReference: { driveId: cli.driveId } }) : await raizCompartida();
    const driveId = raiz.parentReference.driveId;
    const items = await hijos(driveId, raiz.id);
    const dj = items.find(i => i.name.toLowerCase() === 'datos.json');
    if (!dj) throw new Error('La carpeta todavía no tiene datos.json');
    const datos = await (await fetch(dj['@microsoft.graph.downloadUrl'])).json();
    const carp = items.find(i => i.folder && i.name.toLowerCase() === 'informes');
    const lista = carp ? await hijos(driveId, carp.id) : items;
    pdfs = {};
    lista.filter(i => /\.pdf$/i.test(i.name)).forEach(i => (pdfs[i.name.normalize('NFC')] = { driveId, id: i.id }));
    return datos;
  }

  const tienePdf = n => !!pdfs[n.normalize('NFC')];
  async function urlPdf(n) {
    const p = pdfs[n.normalize('NFC')];
    if (!p) throw new Error('el informe no está en la carpeta');
    const j = await g(`/drives/${p.driveId}/items/${p.id}`);
    return j['@microsoft.graph.downloadUrl'];
  }

  return { init, login, logout, cargar, esAdmin, clientesAdmin, carpetasCliente, urlPdf, tienePdf, correos: () => correos(), SinAcceso, get cuenta() { return cuenta; } };
})();
