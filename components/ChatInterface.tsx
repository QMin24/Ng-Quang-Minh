import React, { useState, useEffect, useRef } from 'react';
import { Message } from '../App';
import { UserIcon, BotIcon, SendIcon } from './Icons';
import MarkdownRenderer from './MarkdownRenderer';

interface ChatInterfaceProps {
    history: Message[];
    isLoading: boolean;
    onSendMessage: (message: string) => void;
}

const ChatBubble: React.FC<{ message: Message }> = ({ message }) => {
    const isUser = message.role === 'user';
    
    return (
        <div className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : ''}`}>
            {!isUser && (
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                    <BotIcon />
                </div>
            )}
            <div className={`max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${isUser ? 'bg-[#E57373] text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                 {isUser ? <p>{message.text}</p> : <MarkdownRenderer content={message.text} />}
            </div>
             {isUser && (
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center">
                    <UserIcon />
                </div>
            )}
        </div>
    );
};


const ChatInterface: React.FC<ChatInterfaceProps> = ({ history, isLoading, onSendMessage }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [history, isLoading]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input);
            setInput('');
        }
    };

    return (
        <div className="border-t border-gray-200 mt-4 pt-4 flex flex-col flex-1 min-h-[300px]">
            <p className="text-sm text-center text-gray-500 mb-2 px-4">Bạn có thể hỏi thêm để làm rõ các thông tin trong tài liệu.</p>
            <div className="flex-grow overflow-y-auto px-4">
                {history.map((msg, index) => (
                    <ChatBubble key={index} message={msg} />
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3 my-4">
                        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                           <BotIcon />
                        </div>
                        <div className="max-w-md lg:max-w-lg px-4 py-3 rounded-2xl bg-gray-100 text-gray-800 rounded-bl-none">
                           <div className="flex items-center space-x-2 text-sm">
                               <span className="h-2 w-2 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                               <span className="h-2 w-2 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                               <span className="h-2 w-2 bg-rose-400 rounded-full animate-bounce"></span>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-200">
                <form onSubmit={handleSubmit} className="flex items-center space-x-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Đặt câu hỏi của bạn..."
                        disabled={isLoading}
                        className="w-full p-3 border border-[#CED4DA] rounded-full focus:outline-none focus:ring-2 focus:ring-[#E57373] focus:border-transparent transition-shadow duration-300 disabled:bg-gray-100"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="bg-[#E57373] text-white rounded-full p-3 hover:bg-rose-600 transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                        <SendIcon />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;