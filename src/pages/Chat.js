import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getSocket, initSocket } from '../utils/socket';
import api from '../utils/api';
import { formatDistanceToNow } from 'date-fns';
import { formatPrice } from '../utils/currency';
import './Chat.css';

export default function Chat() {
  const { chatId } = useParams();
  const { user, token } = useAuthStore();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [message, setMessage] = useState('');
  const [typing, setTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChats();
    const socket = getSocket() || initSocket(token);
    
    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);
    socket.on('online_users', setOnlineUsers);
    
    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
      socket.off('online_users', setOnlineUsers);
    };
  }, []);

  useEffect(() => {
    if (chatId) fetchChatDetail(chatId);
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/chats');
      setChats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChatDetail = async (id) => {
    try {
      const { data } = await api.get(`/chats/${id}`);
      setActiveChat(data);
      getSocket()?.emit('join_chat', id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewMessage = ({ chatId: cId, message: msg }) => {
    if (activeChat?._id === cId) {
      setActiveChat((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    }
    fetchChats();
  };

  const handleTyping = ({ userId, name }) => {
    if (userId !== user._id) {
      setTyping(name);
      setTimeout(() => setTyping(false), 3000);
    }
  };

  const handleStopTyping = () => setTyping(false);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !activeChat) return;
    getSocket()?.emit('send_message', { chatId: activeChat._id, content: message });
    setMessage('');
  };

  const handleTypingStart = () => {
    getSocket()?.emit('typing', { chatId: activeChat._id });
  };

  const handleTypingStop = () => {
    getSocket()?.emit('stop_typing', { chatId: activeChat._id });
  };

  const getOtherUser = (chat) => {
    return chat.buyer._id === user._id ? chat.seller : chat.buyer;
  };

  const isUserOnline = (userId) => onlineUsers.includes(userId);

  return (
    <div className="chat-page">
      <div className="container">
        <div className="chat-layout">
          <aside className="chat-sidebar">
            <div className="chat-sidebar-header">
              <h2>Messages</h2>
              <span className="chat-count">{chats.length}</span>
            </div>
            
            <div className="chat-list">
              {chats.map((chat) => {
                const otherUser = getOtherUser(chat);
                const isOnline = isUserOnline(otherUser._id);
                
                return (
                  <Link key={chat._id} to={`/chat/${chat._id}`} className={`chat-item ${chatId === chat._id ? 'active' : ''}`}>
                    <div className="chat-item-avatar">
                      <img src={chat.listing.images[0]} alt="" className="chat-listing-img" />
                      <div className="chat-user-avatar">
                        {otherUser.avatar ? (
                          <img src={otherUser.avatar} alt={otherUser.name} />
                        ) : (
                          <div className="avatar-placeholder">{otherUser.name[0]}</div>
                        )}
                        {isOnline && <div className="online-indicator" />}
                      </div>
                    </div>
                    
                    <div className="chat-item-content">
                      <div className="chat-item-header">
                        <span className="chat-item-name">{otherUser.name}</span>
                        <span className="chat-item-time">
                          {chat.lastMessageAt && formatDistanceToNow(new Date(chat.lastMessageAt))}
                        </span>
                      </div>
                      <p className="chat-item-listing">{chat.listing.title}</p>
                      <p className="chat-item-last">{chat.lastMessage || 'Start a conversation'}</p>
                    </div>
                  </Link>
                );
              })}
              
              {chats.length === 0 && (
                <div className="empty-chats">
                  <div className="empty-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                      <path d="M8 12H16M8 16H13M7 20L3 16V4C3 3.44772 3.44772 3 4 3H20C20.5523 3 21 3.44772 21 4V16C21 16.5523 20.5523 17 20 17H11L7 20Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <p>No conversations yet</p>
                  <span>Start chatting with sellers</span>
                </div>
              )}
            </div>
          </aside>

          <div className="chat-main">
            {activeChat ? (
              <>
                <div className="chat-header">
                  <Link to={`/listings/${activeChat.listing._id}`} className="chat-listing-info">
                    <img src={activeChat.listing.images[0]} alt="" />
                    <div className="chat-listing-details">
                      <p className="chat-listing-title">{activeChat.listing.title}</p>
                      <p className="chat-listing-price">{formatPrice(activeChat.listing.price)}</p>
                      <span className="chat-listing-status">{activeChat.listing.status}</span>
                    </div>
                  </Link>
                  
                  <div className="chat-user-info">
                    <div className="chat-user-details">
                      <span className="chat-user-name">{getOtherUser(activeChat).name}</span>
                      {isUserOnline(getOtherUser(activeChat)._id) ? (
                        <span className="user-status online">Online</span>
                      ) : (
                        <span className="user-status offline">Offline</span>
                      )}
                    </div>
                    <Link to={`/profile/${getOtherUser(activeChat)._id}`} className="view-profile-btn">
                      View Profile
                    </Link>
                  </div>
                </div>

                <div className="chat-messages">
                  {activeChat.messages.map((msg, idx) => {
                    const isOwn = msg.sender._id === user._id;
                    const showAvatar = idx === 0 || activeChat.messages[idx - 1].sender._id !== msg.sender._id;
                    
                    return (
                      <div key={idx} className={`message ${isOwn ? 'sent' : 'received'}`}>
                        {!isOwn && showAvatar && (
                          <div className="message-avatar">
                            {msg.sender.avatar ? (
                              <img src={msg.sender.avatar} alt={msg.sender.name} />
                            ) : (
                              <div className="avatar-placeholder">{msg.sender.name[0]}</div>
                            )}
                          </div>
                        )}
                        <div className="message-bubble">
                          <p>{msg.content}</p>
                          <span className="message-time">
                            {formatDistanceToNow(new Date(msg.createdAt))} ago
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  
                  {typing && (
                    <div className="typing-indicator">
                      <div className="typing-avatar">
                        <div className="avatar-placeholder">{typing[0]}</div>
                      </div>
                      <div className="typing-bubble">
                        <div className="typing-dots">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={sendMessage} className="chat-input-form">
                  <div className="chat-input-container">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onFocus={handleTypingStart}
                      onBlur={handleTypingStop}
                    />
                    <button type="submit" disabled={!message.trim()} className="send-btn">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="chat-empty">
                <div className="empty-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                    <path d="M8 12H16M8 16H13M7 20L3 16V4C3 3.44772 3.44772 3 4 3H20C20.5523 3 21 3.44772 21 4V16C21 16.5523 20.5523 17 20 17H11L7 20Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3>Select a conversation</h3>
                <p>Choose a chat from the sidebar to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
