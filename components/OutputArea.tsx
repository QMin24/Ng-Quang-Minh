import React from 'react';
import { useState } from 'react';

import MarkdownRenderer from './MarkdownRenderer';
import ChatInterface from './ChatInterface';
import { CopyIcon, CheckIcon } from './Icons';
import Spinner from './Spinner';
import { Message } from '../App';

interface OutputAreaProps {
    content: string;
    isLoading: boolean;
    error: string | null;
    chatHistory: Message[];
    isChatLoading: boolean;
    onSendMessage: (message: string) => void;
}

const OutputArea: React.FC<OutputAreaProps> = ({ content, isLoading, error, chatHistory, isChatLoading, onSendMessage }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (content) {
            navigator.clipboard.writeText(content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const renderContent = () => {
        if (isLoading) {
            return <Spinner />;
        }
        if (error) {
            return <div className="text-center text-red-500">{error}</div>;
        }
        if (content) {
            return <MarkdownRenderer content={content} />;
        }
        return (
            <div className="text-center text-gray-500">
                <p>Kết quả tổng hợp sẽ xuất hiện ở đây.</p>
                <p className="mt-2 text-sm">Hãy dán tài liệu vào ô bên trái và nhấn "Tổng Hợp Ngay" để bắt đầu.</p>
            </div>
        );
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full relative min-h-[400px] md:min-h-0">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Kết quả tổng hợp</h2>
                {content && !isLoading && (
                    <button
                        onClick={handleCopy}
                        className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-[#212529] font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm"
                    >
                        {copied ? <CheckIcon /> : <CopyIcon />}
                        <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                )}
            </div>
            <div className="w-full flex-grow border border-[#CED4DA] rounded-lg overflow-y-auto bg-white transition-opacity duration-300 animate-fade-in flex flex-col">
                <div className="p-4 flex-grow">
                    {renderContent()}
                </div>
                {content && !error && !isLoading && (
                    <ChatInterface 
                        history={chatHistory}
                        isLoading={isChatLoading}
                        onSendMessage={onSendMessage}
                    />
                )}
            </div>
        </div>
    );
};

export default OutputArea;
