'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import Image from 'next/image'
import { FormEvent, useEffect, useRef, useState } from 'react'
import { ArrowUp, MessageCircle, Sparkles, X } from 'lucide-react'

const suggestions = ['Show me phones from Jumia', 'Help me compare two products', 'What should I check before buying?']

export function DuckAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [chatError, setChatError] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
    onError: () => setChatError(true),
    onFinish: () => setChatError(false),
  })
  const isBusy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isBusy])

  useEffect(() => {
    const openAssistant = () => setOpen(true)
    window.addEventListener('halisi:open-duck', openAssistant)
    return () => window.removeEventListener('halisi:open-duck', openAssistant)
  }, [])

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = input.trim()
    if (!message || isBusy) return
    setChatError(false)
    sendMessage({ text: message })
    setInput('')
  }

  function askSuggestion(suggestion: string) {
    setChatError(false)
    sendMessage({ text: suggestion })
  }

  return (
    <div className="duck-assistant" id="ask-duck">
      {open && (
        <section className="duck-panel" aria-label="Duck, the Halisi shopping assistant">
          <header className="duck-panel-header">
            <span className="duck-avatar"><Image src="/halisi-duck.webp" alt="" width={52} height={52} /></span>
            <div className="duck-title"><strong>Duck</strong><span><i /> Halisi shopping assistant</span></div>
            <button className="duck-close" type="button" aria-label="Close assistant" onClick={() => setOpen(false)}><X size={18} /></button>
          </header>
          <div className="duck-messages" aria-live="polite" aria-relevant="additions text">
            <div className="duck-welcome">
              <span className="duck-welcome-label"><Sparkles size={13} /> HERE TO HELP</span>
              <p>I can explain product details and compare items from Halisi&apos;s Jumia listing snapshot. If something hasn&apos;t been confirmed, I&apos;ll say so.</p>
            </div>
            {messages.map((message) => {
              const text = message.parts.filter((part) => part.type === 'text').map((part) => part.text).join('')
              if (!text) return null
              return <div className={`duck-message duck-message-${message.role}`} key={message.id}>{text}</div>
            })}
            {isBusy && <div className="duck-message duck-message-assistant duck-typing" role="status">Duck is thinking<span>...</span></div>}
            {(error || chatError) && <p className="duck-error" role="alert">Duck couldn&apos;t complete a reply just now. The product details on the page remain the source of truth; please try again later.</p>}
            {messages.length === 0 && <div className="duck-suggestions">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => askSuggestion(suggestion)}>{suggestion}</button>)}</div>}
            <div ref={messagesEndRef} />
          </div>
          <form className="duck-composer" ref={formRef} onSubmit={submitMessage}>
            <label className="sr-only" htmlFor="duck-message">Ask Duck a question</label>
            <input
              id="duck-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.shiftKey) return
                if (event.nativeEvent.isComposing || event.keyCode === 229) return
                event.preventDefault()
                formRef.current?.requestSubmit()
              }}
              placeholder="Ask about a product..."
              disabled={isBusy}
              autoComplete="off"
            />
            <button type="submit" aria-label="Send message" disabled={!input.trim() || isBusy}><ArrowUp size={18} /></button>
          </form>
          <p className="duck-disclaimer">Duck can make mistakes. Confirm product, delivery, and warranty details before buying.</p>
        </section>
      )}
      <button className={`duck-launcher ${open ? 'duck-launcher-open' : ''}`} type="button" aria-label={open ? 'Close Duck shopping assistant' : 'Chat with Duck, the Halisi shopping assistant'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={23} /> : <><Image src="/halisi-duck.webp" alt="" width={54} height={54} /><span className="duck-launcher-dot" /><span className="duck-launcher-label"><MessageCircle size={13} /> Ask Duck</span></>}
      </button>
    </div>
  )
}
