import React from 'react';
import type { HistoryItem } from '../services/historyService';
import { CloseIcon } from './Icons';

interface HistorySidebarProps {
    isVisible: boolean;
    historyItems: HistoryItem[];
    onSelectItem: (item: HistoryItem) => void;
    onClose: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ isVisible, historyItems, onSelectItem, onClose }) => {
    
    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <>
            {/* Overlay */}
            <div 
                className={`fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
                aria-hidden="true"
            ></div>

            {/* Sidebar */}
            <aside 
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-in-out ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="history-heading"
            >
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 id="history-heading" className="text-xl font-semibold">Lịch sử tổng hợp</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100" aria-label="Đóng lịch sử">
                        <CloseIcon />
                    </button>
                </div>
                <div className="overflow-y-auto h-[calc(100%-65px)]">
                    {historyItems.length === 0 ? (
                        <p className="text-center text-gray-500 p-8">Chưa có lịch sử nào.</p>
                    ) : (
                        <ul>
                            {historyItems.map(item => (
                                <li key={item.id} className="border-b last:border-b-0">
                                    <button 
                                        onClick={() => onSelectItem(item)}
                                        className="w-full text-left p-4 hover:bg-rose-50 transition-colors"
                                    >
                                        <p className="font-semibold text-rose-800 truncate" title={item.inputTextSnippet}>{item.inputTextSnippet}</p>
                                        <p className="text-sm text-gray-500 mt-1">{formatDate(item.timestamp)}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </aside>
        </>
    );
};

export default HistorySidebar;
