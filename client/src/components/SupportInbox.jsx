import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import api from '../services/api';
import useAuth from '../hooks/useAuth';

let socket;

function SupportInbox() {
  const { user } = useAuth();
  const [activeRooms, setActiveRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchRooms();
    
    if (!socket) {
      socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5001', {
        withCredentials: true
      });

      socket.on('receive_message', (data) => {
        // Only append if we are currently looking at that room
        setMessages((prev) => {
          // Check if data belongs to the currently selected room
          // (State inside event listeners can be tricky, relying on functional update)
          return [...prev, data];
        });
      });
    }

    return () => {
      // clean up
    };
  }, []);

  useEffect(() => {
    if (selectedRoom) {
      fetchMessages(selectedRoom);
      socket.emit('join_room', selectedRoom);
    }
  }, [selectedRoom]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchRooms = async () => {
    try {
      const res = await api.get('/seller/chats');
      setActiveRooms(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async (roomId) => {
    try {
      const res = await api.get(`/seller/chats/${roomId}`);
      setMessages(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || !socket || !selectedRoom) return;
    
    const msgData = {
      roomId: selectedRoom,
      message: inputMsg,
      senderId: user?._id || 'admin',
      senderName: user?.storeName || 'Support',
      timestamp: new Date().toISOString()
    };
    
    socket.emit('send_message', msgData);
    setInputMsg('');
  };

  return (
    <div className="flex h-[600px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Sidebar: Chat Rooms */}
      <div className="w-1/3 bg-slate-50 border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-bold text-slate-900">Active Chats</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {activeRooms.length === 0 ? (
            <p className="text-xs text-slate-500 p-4 text-center">No active chats.</p>
          ) : (
            activeRooms.map(room => (
              <button
                key={room}
                onClick={() => setSelectedRoom(room)}
                className={`w-full text-left p-4 border-b border-slate-100 transition hover:bg-slate-100 ${selectedRoom === room ? 'bg-slate-200 font-bold' : ''}`}
              >
                <p className="text-sm text-slate-800 truncate">{room.replace('user_', 'User: ')}</p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white relative">
        {selectedRoom ? (
          <>
            <div className="p-4 border-b border-slate-200 bg-slate-900 text-white">
              <h3 className="font-bold">{selectedRoom.replace('user_', 'Customer ')}</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs font-medium text-slate-400">
                  No messages yet.
                </div>
              ) : (
                messages.filter(m => m.roomId === selectedRoom).map((m, i) => (
                  <div key={i} className={`flex flex-col ${m.senderId === user?._id ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-400 mb-0.5 px-1">{m.senderName}</span>
                    <div className={`px-4 py-2 rounded-2xl max-w-[80%] text-xs shadow-sm ${
                      m.senderId === user?._id 
                        ? 'bg-blue-600 text-white rounded-tr-sm' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm'
                    }`}>
                      {m.message}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-0.5 px-1">
                      {new Date(m.createdAt || m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-slate-100">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type your reply..."
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  className="flex-1 rounded-full bg-slate-100 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button 
                  type="submit"
                  disabled={!inputMsg.trim()}
                  className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition font-bold disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-slate-400 text-sm font-semibold">Select a chat to view messages.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SupportInbox;
