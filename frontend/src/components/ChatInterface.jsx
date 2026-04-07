import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import Stage1 from './Stage1';
import Stage2 from './Stage2';
import Stage3 from './Stage3';
import './ChatInterface.css';

const COUNCIL_MEMBERS = [
  { name: 'GPT-5.1', delay: '0s' },
  { name: 'Gemini 3', delay: '0.5s', chairman: true },
  { name: 'Claude 4.5', delay: '1s' },
  { name: 'Grok-4', delay: '1.5s' },
];

export default function ChatInterface({
  conversation,
  onSendMessage,
  isLoading,
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const hasMessages = conversation?.messages?.length > 0;

  // Show the council welcome + input when there are no messages yet
  if (!hasMessages) {
    return (
      <div className="chat-interface">
        <div className="empty-state">
          <div className="council-chamber">
            <div className="council-ring"></div>
            <div className="council-orbs">
              {COUNCIL_MEMBERS.map((member) => (
                <div
                  key={member.name}
                  className={`council-orb ${member.chairman ? 'chairman' : ''}`}
                  style={{ animationDelay: member.delay }}
                >
                  <span className="orb-label">{member.name}</span>
                  {member.chairman && <span className="chairman-badge">Chair</span>}
                </div>
              ))}
            </div>
          </div>
          <h2 className="tagline">Convene the Council</h2>
          <p className="subtitle">Ask a question to begin deliberation</p>
        </div>
        <form className="input-form" onSubmit={handleSubmit}>
          <textarea
            className="message-input"
            placeholder="Ask your question... (Shift+Enter for new line, Enter to send)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            rows={3}
          />
          <button
            type="submit"
            className="send-button"
            disabled={!input.trim() || isLoading}
          >
            Send
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="chat-interface">
      <div className="messages-container">
        {conversation.messages.map((msg, index) => (
          <div key={index} className="message-group">
            {msg.role === 'user' ? (
              <div className="user-message">
                <div className="message-label">You</div>
                <div className="message-content">
                  <div className="markdown-content">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ) : (
              <div className="assistant-message">
                <div className="message-label">LLM Council</div>

                {msg.loading?.stage1 && (
                  <div className="stage-loading">
                    <div className="spinner"></div>
                    <span>Running Stage 1: Collecting individual responses...</span>
                  </div>
                )}
                {msg.stage1 && <Stage1 responses={msg.stage1} />}

                {msg.loading?.stage2 && (
                  <div className="stage-loading">
                    <div className="spinner"></div>
                    <span>Running Stage 2: Peer rankings...</span>
                  </div>
                )}
                {msg.stage2 && (
                  <Stage2
                    rankings={msg.stage2}
                    labelToModel={msg.metadata?.label_to_model}
                    aggregateRankings={msg.metadata?.aggregate_rankings}
                  />
                )}

                {msg.loading?.stage3 && (
                  <div className="stage-loading">
                    <div className="spinner"></div>
                    <span>Running Stage 3: Final synthesis...</span>
                  </div>
                )}
                {msg.stage3 && <Stage3 finalResponse={msg.stage3} />}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <span>Consulting the council...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
