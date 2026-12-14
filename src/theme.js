export const lireTheme = () => {
  try { return localStorage.getItem('theme') || 'auto' } catch { return 'auto' }
}
export function appliquerTheme(choix = lireTheme()) {
  try { localStorage.setItem('theme', choix) } catch { /* choix non mémorisé */ }
  const sombre = choix === 'sombre' || (choix === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'jour'
}
