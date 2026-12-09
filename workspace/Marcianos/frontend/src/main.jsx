import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
// Nunito: a única letra do site, na página de reserva e no painel do dono
import '@fontsource-variable/nunito'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
