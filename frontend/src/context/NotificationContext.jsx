import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { connectSocket } from '../lib/socket';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const NotifContext = createContext({ notifications: [], unread: 0, markRead: () => {} });

export const NotifProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    const socket = connectSocket();
    socketRef.current = socket;

    const handleNotif = (notif) => {
      setNotifications(prev => [notif, ...prev]);
      setUnread(n => n + 1);
      toast(notif.message, { duration: 5000 });
    };

    socket.on('notification', handleNotif);

    return () => {
      socket.off('notification', handleNotif);
    };
  }, [user]);

  // Reset on logout
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnread(0);
    }
  }, [user]);

  const markRead = () => setUnread(0);

  return (
    <NotifContext.Provider value={{ notifications, unread, markRead }}>
      {children}
    </NotifContext.Provider>
  );
};

export const useNotif = () => useContext(NotifContext);
