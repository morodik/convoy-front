import { useState } from 'react'
import Topbar from '../components/layout/Topbar'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function ChatScreen({
  navItems,
  currentScreen,
  user,
  onNavigate,
  onSignOut,
}) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')

  const sendMessage = () => {
    if (!input.trim()) return
    setMessages(prev => [...prev, {
      id: Date.now(),
      text: input,
      from: user.username,
      time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    }])
    setInput('')
  }

  return (
    <div className="screen" style={{ flexDirection: 'column' }}>
      <Topbar
        navItems={navItems}
        currentScreen={currentScreen}
        user={user}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* заголовок чата */}
        <div style={{
          padding: '12px 20px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{ width: 28, height: 28, background: 'var(--amber)', borderRadius: '50%' }} />
          <div>
            <div style={{ fontSize: '13px' }}>Общий чат</div>
            <div style={{ fontSize: '10px', color: 'var(--muted)' }}>онлайн</div>
          </div>
        </div>

        {/* сообщения */}
        <div style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto',
          background: 'var(--bg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {messages.length === 0 ? (
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--muted)',
              fontSize: '11px',
              textAlign: 'center'
            }}>
              Чат пустой.<br />Напиши первое сообщение
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{
                  maxWidth: '72%',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  background: msg.from === user.username ? 'var(--amber-dim)' : 'var(--surface)',
                  color: msg.from === user.username ? 'var(--amber)' : 'var(--text)'
                }}>
                  {msg.text}
                </div>
                <div style={{ fontSize: '9px', color: 'var(--muted)', marginTop: '4px' }}>
                  {msg.from} • {msg.time}
                </div>
              </div>
            ))
          )}
        </div>

        {/* поле ввода */}
        <div style={{
          padding: '12px 20px',
          borderTop: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex',
          gap: '8px'
        }}>
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Сообщение..."
            onKeyPress={e => e.key === 'Enter' && sendMessage()}
            style={{ flex: 1 }}
          />
          <Button onClick={sendMessage} disabled={!input.trim()} style={{ width: 'auto', padding: '0 18px' }}>
            →
          </Button>
        </div>
      </div>
    </div>
  )
}