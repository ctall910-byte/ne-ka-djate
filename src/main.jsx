import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/700.css'
import './index.css'
import App from './App.jsx'
import Licence from './composants/Licence.jsx'
import { appliquerTheme } from './theme.js'

appliquerTheme()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Licence><App /></Licence>
  </StrictMode>,
)
