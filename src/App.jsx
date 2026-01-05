import { useState, useRef, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef(null)
    const inputRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return

        const userMessage = { type: 'user', text: input, time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }
        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            const response = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: input })
            })
            const data = await response.json()
            const botMessage = {
                type: 'bot',
                text: data.response,
                intent: data.intent,
                confidence: (data.confidence * 100).toFixed(1),
                time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
            }
            setMessages(prev => [...prev, botMessage])
        } catch (error) {
            console.error('Error sending message:', error)
            setMessages(prev => [...prev, { type: 'bot', text: 'Maaf, terjadi kesalahan koneksi. Silakan coba lagi.', time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }])
        }
        setIsLoading(false)
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    const handleQuickAction = (text) => {
        setInput(text)
        inputRef.current?.focus()
    }

    const quickActions = [
        'Ada kue apa saja?',
        'Harga kue ulang tahun',
        'Cara pemesanan',
        'Metode pembayaran',
        'Area pengiriman'
    ]

    return (
        <div className="app-container">
            <header className="header">
                <div className="header-content">
                    <div className="logo">K</div>
                    <h1>Toko Kue Manis</h1>
                </div>
            </header>

            <div className="chat-container">
                <div className="chat-messages">
                    {messages.length === 0 ? (
                        <div className="welcome-message">
                            <div className="welcome-icon">K</div>
                            <h2>Selamat Datang</h2>
                            <p>Saya asisten virtual Toko Kue Manis. Tanyakan apapun tentang kue, harga, pemesanan, atau pengiriman.</p>
                            <div className="quick-actions">
                                {quickActions.map((action, index) => (
                                    <button key={index} className="quick-action" onClick={() => handleQuickAction(action)}>
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((message, index) => (
                            <div key={index} className={`message ${message.type}`}>
                                <div className="message-avatar">{message.type === 'bot' ? 'K' : 'U'}</div>
                                <div className="message-content">
                                    <p className="message-text">{message.text}</p>
                                    <div className="message-meta">
                                        <span>{message.time}</span>
                                        {message.confidence && <span>{message.confidence}%</span>}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    {isLoading && (
                        <div className="message bot">
                            <div className="message-avatar">K</div>
                            <div className="message-content">
                                <div className="typing-indicator">
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            <div className="input-container">
                <div className="input-wrapper">
                    <textarea
                        ref={inputRef}
                        className="input-field"
                        placeholder="Ketik pesan Anda..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                    />
                    <button className="send-button" onClick={sendMessage} disabled={isLoading || !input.trim()}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default App
