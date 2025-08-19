import React from 'react';
import { HistoryIcon } from './Icons';

interface HeaderProps {
    onToggleHistory: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleHistory }) => {
    return (
        <header className="bg-white shadow-sm sticky top-0 z-20">
            <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
                        Trợ Lý Ôn Thi M2
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">M2 Exam Prep Synthesizer</p>
                </div>
                <button
                    onClick={onToggleHistory}
                    className="flex items-center gap-2 text-gray-600 hover:text-[#E57373] transition-colors p-2 rounded-lg hover:bg-rose-50"
                    aria-label="Xem lịch sử"
                >
                    <HistoryIcon />
                    <span className="hidden md:inline font-semibold">Lịch sử</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
