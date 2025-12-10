import React, { useState, useEffect, useRef } from 'react';

const ChatModal = ({ npc, onClose, onSendMessage, messages, isLoading }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    if (!npc) return null;

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content bg-dark border-light text-white shadow-lg">
                    <div className="modal-header border-secondary">
                        <h5 className="modal-title d-flex align-items-center">
                            <span className="fs-3 me-2">{npc.avatar}</span>
                            <div>
                                <div className="fw-bold">{npc.name}</div>
                                <div className="small text-white-50">{npc.role}</div>
                            </div>
                        </h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body p-0">
                        <div className="d-flex flex-column" style={{ height: '500px' }}>
                            <div className="flex-grow-1 overflow-auto p-3" id="chat-messages">
                                <div className="text-center text-white-50 small mb-3">
                                    Start of conversation with {npc.name} ({npc.personality})
                                </div>

                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                                        <div className={`p-3 rounded-3 ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-secondary text-white'}`}
                                            style={{ maxWidth: '75%' }}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}

                                {isLoading && (
                                    <div className="d-flex justify-content-start mb-3">
                                        <div className="bg-secondary text-white p-3 rounded-3">
                                            <div className="spinner-border spinner-border-sm text-light" role="status">
                                                <span className="visually-hidden">Typing...</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="p-3 border-top border-secondary bg-dark">
                                <form onSubmit={handleSubmit} className="d-flex gap-2">
                                    <input
                                        type="text"
                                        className="form-control bg-secondary text-white border-0"
                                        placeholder="Type your message..."
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        disabled={isLoading}
                                        autoFocus
                                    />
                                    <button type="submit" className="btn btn-primary" disabled={isLoading || !input.trim()}>
                                        <i className="bi bi-send-fill"></i>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatModal;
