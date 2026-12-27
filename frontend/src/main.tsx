import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Shows the error on screen instead of a blank white page
class ErrorScreen extends Component<{ children: ReactNode }, { error: string }> {
  state = { error: '' }
  static getDerivedStateFromError(error: unknown) { return { error: String(error) } }
  render() {
    return this.state.error
      ? <pre style={{ padding: 24, whiteSpace: 'pre-wrap', color: '#8a2f24' }}>CANYET hit an error:{'\n'}{this.state.error}</pre>
      : this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><ErrorScreen><App /></ErrorScreen></StrictMode>,
)
