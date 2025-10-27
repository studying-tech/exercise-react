/**
 * React Form Components - Main Entry Point
 * アプリケーションのエントリーポイント
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'

// CSSファイルをここで読み込みます
import './styles/global.css' 

// 多言語設定ファイルをここで読み込みます (← この行が重要です！)
import './i18n'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)