import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Send, User as UserIcon } from 'lucide-react';

export default function Chat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await api.get('/messages/conversations');
        setConversations(data);
      } catch (err) {
        toast.error('Failed to load conversations');
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
    const interval = setInterval(fetchConversations, 10000); // Simple polling
    return () => clearInterval(interval);
  }, []);

  const fetchMessages = async (userId) => {
    try {
      const { data } = await api.get(`/messages/${userId}`);
      setMessages(data);
      setActiveConv(userId);
      // Mark local conv as read
      setConversations(conversations.map(c => c.user._id === userId ? { ...c, unread: 0 } : c));
    } catch (err) {
      toast.error('Failed to load messages');
    }
  };

  useEffect(() => {
    if (activeConv) fetchMessages(activeConv);
    // eslint-disable-next-line
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;
    try {
      const { data } = await api.post('/messages', { receiver: activeConv, content: newMessage });
      setMessages([...messages, data]);
      setNewMessage('');
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  if (loading) return <div className="page loading"><div className="spinner"></div></div>;

  return (
    <div className="page pb-8">
      <div className="container">
        <h1 className="section-title mb-6">Messages</h1>

        <div className="chat-layout">
          {/* Sidebar */}
          <div className="chat-sidebar bg-card">
            {conversations.length === 0 ? (
              <div className="p-4 text-center text-muted">No conversations yet.</div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.user._id}
                  className={`flex items-center gap-3 p-4 w-full text-left border-b border-[var(--border)] transition hover:bg-[rgba(255,255,255,0.05)] ${activeConv === conv.user._id ? 'bg-[rgba(99,102,241,0.1)]' : ''}`}
                  onClick={() => setActiveConv(conv.user._id)}
                  style={{ background: activeConv === conv.user._id ? 'rgba(99,102,241,0.1)' : 'transparent', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-primary flex flex-shrink-0 items-center justify-center text-white font-bold" style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {conv.user.name[0]}
                    </div>
                    {conv.unread > 0 && (
                      <span className="absolute -top-1 -right-1 bg-danger text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 font-bold" style={{ position: 'absolute', top: -4, right: -4, background: 'var(--danger)', color: '#fff', fontSize: '10px', minWidth: '18px', height: '18px', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {conv.unread}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0" style={{ minWidth: 0, flex: 1 }}>
                    <h4 className="font-bold truncate" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{conv.user.name}</h4>
                    <p className="text-sm text-muted truncate" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {conv.lastMessage?.content}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Main Chat Area */}
          <div className="chat-main bg-card2">
            {!activeConv ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted h-full">
                <UserIcon size={48} className="mb-4 opacity-50" />
                <p>Select a conversation to start messaging</p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-[var(--border)] bg-card flex items-center justify-between" style={{ padding: '16px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}>
                  <h3 className="font-bold m-0">{conversations.find((c) => c.user._id === activeConv)?.user.name}</h3>
                </div>

                {/* Messages List */}
                <div className="chat-messages p-4 flex-1 overflow-y-auto" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {messages.map((msg, i) => {
                    const isMine = msg.sender._id === user._id || msg.sender === user._id;
                    return (
                      <div key={msg._id || i} className={`chat-bubble ${isMine ? 'sent' : 'recv'}`} style={{
                        maxWidth: '70%', padding: '10px 16px', borderRadius: '18px', fontSize: '0.9rem', lineHeight: 1.5,
                        background: isMine ? 'var(--gradient)' : 'var(--bg-card)',
                        color: isMine ? '#fff' : 'var(--text-primary)',
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        borderBottomRightRadius: isMine ? '4px' : '18px',
                        borderBottomLeftRadius: isMine ? '18px' : '4px',
                        border: isMine ? 'none' : '1px solid var(--border)'
                      }}>
                        {msg.content}
                        <div className="text-[10px] mt-1 opacity-70 text-right" style={{ fontSize: '10px', marginTop: '4px', opacity: 0.7, textAlign: 'right' }}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSend} className="chat-input-bar bg-card p-4 border-t border-[var(--border)]" style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)', padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-input flex-1 m-0"
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    style={{ flex: 1, margin: 0 }}
                  />
                  <button type="submit" className="btn btn-primary" disabled={!newMessage.trim()} style={{ padding: '12px' }}>
                    <Send size={18} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
