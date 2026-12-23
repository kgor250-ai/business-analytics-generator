import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  MessageSquare,
  Send,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  Tag,
  HelpCircle
} from 'lucide-react';

export const AskYourData = () => {
  const { selectedDatasetId, currentDataset, showToast } = useApp();
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your verified Data Q&A Agent. Ask me anything about your uploaded dataset (revenue trends, regional sales, margins, top products). I will only answer with verified numbers from your records.'
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const sampleQuestions = [
    'What was the total verified revenue?',
    'Which region generated the highest profit?',
    'What is our current profit margin %?',
    'What was our customer reach and AOV?',
    'How does current performance compare to prior period?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (qText) => {
    const query = qText || inputQuestion;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!qText) setInputQuestion('');
    setLoading(true);

    try {
      const res = await api.sendChatMessage(selectedDatasetId, query);
      const aiMsg = {
        sender: 'ai',
        text: res.answer,
        citations: res.citations || []
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Ask Your Data (Conversational BI)</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          Natural-language Q&A grounded strictly in {currentDataset ? currentDataset.filename : 'active dataset'}.
        </p>
      </div>

      {/* Grounding Banner */}
      <div className="safety-disclaimer" style={{ marginBottom: 14 }}>
        <ShieldCheck size={17} style={{ flexShrink: 0 }} />
        <span>
          <strong>Grounded Query Engine:</strong> Hallucination-free responses. If information is not in the dataset records, the agent explicitly returns <em>"The available data is insufficient to determine this."</em>
        </span>
      </div>

      {/* Suggested Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            className="btn btn-secondary btn-sm"
            onClick={() => handleSend(q)}
            style={{ fontSize: '12px', padding: '5px 10px', borderRadius: 20 }}
          >
            <Sparkles size={12} color="var(--accent-primary)" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div
        className="glass-card"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          marginBottom: 16
        }}
      >
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              gap: 12,
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {m.sender === 'ai' && (
              <div style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'var(--gradient-brand)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Bot size={18} />
              </div>
            )}

            <div style={{
              background: m.sender === 'user' ? 'var(--accent-primary)' : 'var(--bg-surface-elevated)',
              color: '#fff',
              padding: '12px 16px',
              borderRadius: 12,
              border: m.sender === 'user' ? 'none' : '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.6, color: m.sender === 'user' ? '#fff' : 'var(--text-primary)' }}>
                {m.text}
              </p>

              {/* Verified Citations */}
              {m.citations && m.citations.length > 0 && (
                <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {m.citations.map((c, cIdx) => (
                    <span key={cIdx} className="badge badge-info" style={{ fontSize: '10px' }}>
                      <Tag size={10} /> {c.metric || c.region || c.product}: {c.value || c.revenue}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <User size={18} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 12, alignSelf: 'flex-start' }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--gradient-brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={18} />
            </div>
            <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 16px', borderRadius: 12, fontSize: '13px', color: 'var(--text-muted)' }}>
              Consulting verified dataset engine...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div style={{ display: 'flex', gap: 10 }}>
        <input
          type="text"
          className="glass-input"
          placeholder="Ask a question about your business data (e.g. Which region performed best in profit?)..."
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={loading}
          style={{ flex: 1 }}
        />
        <button
          className="btn btn-primary"
          onClick={() => handleSend()}
          disabled={loading || !inputQuestion.trim()}
        >
          <Send size={16} />
          <span>Ask Agent</span>
        </button>
      </div>
    </div>
  );
};
