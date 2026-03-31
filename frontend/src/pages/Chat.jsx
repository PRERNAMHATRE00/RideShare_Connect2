import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, ArrowLeft, Lock } from 'lucide-react';
import api from '../lib/api';
import { connectSocket } from '../lib/socket';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Chat() {
  const { bookingId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [msgRes, bookRes] = await Promise.all([
          api.get(`/chat/${bookingId}`),
          api.get('/bookings/my')
        ]);
        setMessages(msgRes.data);
        setBooking(bookRes.data.find(x => x._id === bookingId));
      } catch { toast.error('Failed to load chat'); }
      finally { setLoading(false); }
    };
    load();

    const socket = connectSocket();
    socketRef.current = socket;
    socket.emit('join_booking', bookingId);
    socket.on('new_message', msg => setMessages(prev => [...prev, msg]));
    return () => socket.off('new_message');
  }, [bookingId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current?.emit('send_message', { bookingId, text: text.trim() });
    setText('');
  };

  if (loading) return (
    <div className="page-bg pt-20 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#1a237e', borderTopColor: 'transparent' }} />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col max-w-2xl mx-auto pt-16" style={{ background: '#e8f0fe' }}>
      {/* Header */}
      <div className="px-4 py-3 flex items-center gap-3 shadow-sm" style={{ background: 'white', borderBottom: '1px solid #e8eaf6' }}>
        <button onClick={() => navigate('/dashboard')} style={{ color: '#1a237e' }}>
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          {booking ? (
            <>
              <p className="font-bold text-sm" style={{ color: '#1a237e' }}>
                {booking.ride?.from} → {booking.ride?.to}
              </p>
              <p className="text-xs" style={{ color: '#9fa8da' }}>
                {booking.ride?.driver?.name} · {booking.ride?.date && new Date(booking.ride.date).toLocaleDateString('en-IN')}
              </p>
            </>
          ) : <p className="font-bold text-sm" style={{ color: '#1a237e' }}>Chat</p>}
        </div>
        <Lock size={14} style={{ color: '#43a047' }} />
      </div>

      {/* Privacy notice */}
      <div className="px-4 py-2 text-center" style={{ background: '#f0f4ff' }}>
        <span className="text-xs" style={{ color: '#9fa8da' }}>🔒 Messages are private and visible only to you and the other person</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <p className="text-sm" style={{ color: '#9fa8da' }}>No messages yet. Say hi! 👋</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
          return (
            <motion.div key={msg._id || i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex flex-col gap-1 max-w-xs lg:max-w-md ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && <span className="text-xs px-1" style={{ color: '#9fa8da' }}>{msg.sender?.name}</span>}
                <div className="px-4 py-2.5 rounded-2xl text-sm"
                  style={isMe
                    ? { background: '#1a237e', color: 'white', borderBottomRightRadius: '4px' }
                    : { background: 'white', color: '#1a237e', border: '1px solid #e8eaf6', borderBottomLeftRadius: '4px' }}>
                  {msg.text}
                </div>
                <span className="text-xs px-1" style={{ color: '#c5cae9' }}>
                  {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3" style={{ background: 'white', borderTop: '1px solid #e8eaf6' }}>
        <form onSubmit={sendMessage} className="flex gap-2">
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..."
            className="input-field flex-1 px-4 py-2.5 text-sm" />
          <button type="submit" disabled={!text.trim()}
            className="btn-primary w-10 h-10 rounded-xl flex items-center justify-center disabled:opacity-40">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
