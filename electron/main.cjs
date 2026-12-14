// Fenêtre Windows de Né ka Djaté (hors ligne)
const { app, BrowserWindow, protocol, net, shell } = require('electron')
const path = require('path')
const { pathToFileURL } = require('url')

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }])

app.whenReady().then(() => {
  const dist = path.join(__dirname, '..', 'dist')
  protocol.handle('app', (requete) => {
    const chemin = decodeURIComponent(new URL(requete.url).pathname)
    const fichier = path.join(dist, chemin === '/' ? 'index.html' : chemin)
    if (!fichier.startsWith(dist)) return new Response('', { status: 403 })
    return net.fetch(pathToFileURL(fichier).toString())
  })
  const fenetre = new BrowserWindow({ width: 1200, height: 800, autoHideMenuBar: true })
  // Seuls les liens WhatsApp s’ouvrent à l’extérieur
  fenetre.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://wa.me/')) shell.openExternal(url)
    return { action: 'deny' }
  })
  fenetre.loadURL('app://local/')
})
app.on('window-all-closed', () => app.quit())
