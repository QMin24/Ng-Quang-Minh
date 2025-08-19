import React, { useRef } from 'react';
import { UploadIcon, ClearIcon, FileIcon, PlusIcon } from './Icons';

interface InputAreaProps {
    value: string;
    onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
    onSubmit: () => void;
    isLoading: boolean;
    isParsing: boolean;
    selectedFile: File | null;
    onFileChange: (file: File | null) => void;
    isCollapsed: boolean;
    onStartNew: () => void;
}

const InputArea: React.FC<InputAreaProps> = ({ value, onChange, onSubmit, isLoading, isParsing, selectedFile, onFileChange, isCollapsed, onStartNew }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isDisabled = isLoading || isParsing;

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] || null;
        onFileChange(file);
        if (event.target) {
            event.target.value = '';
        }
    };

    if (isCollapsed) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-center items-center h-full min-h-[120px] transition-all duration-300">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onStartNew}
                        className="bg-[#E57373] text-white font-bold p-3 rounded-full hover:bg-rose-600 transition-colors duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        aria-label="Bắt đầu bài học mới"
                        title="Bắt đầu bài học mới"
                    >
                        <PlusIcon />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Tài liệu cần tổng hợp</h2>
            </div>
            
            <div className="relative flex-grow flex flex-col">
                <textarea
                    value={value}
                    onChange={onChange}
                    placeholder="Dán toàn bộ nội dung tài liệu của bạn vào đây, hoặc tải file lên..."
                    className="w-full flex-grow p-4 border border-[#CED4DA] rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#E57373] focus:border-transparent transition-shadow duration-300 min-h-[300px] lg:min-h-[400px]"
                    disabled={isDisabled}
                />
            </div>

            {selectedFile && (
                <div className="my-3 flex items-center justify-between bg-rose-50 text-rose-800 text-sm font-medium px-4 py-2 rounded-lg border border-rose-200 animate-fade-in">
                    <div className="flex items-center gap-3 overflow-hidden">
                         <FileIcon />
                         <span className="truncate" title={selectedFile.name}>{selectedFile.name}</span>
                    </div>
                    <button 
                        onClick={() => onFileChange(null)} 
                        className="ml-2 text-rose-500 hover:text-rose-700 flex-shrink-0"
                        aria-label="Remove selected file"
                        disabled={isDisabled}
                    >
                       <ClearIcon />
                    </button>
                </div>
            )}

            <div className="mt-4 flex flex-col sm:flex-row gap-4">
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInputChange}
                    className="hidden"
                    accept=".txt,.png,.jpeg,.jpg,.pdf,.docx,.xlsx"
                />
                <button
                    onClick={handleUploadClick}
                    disabled={isDisabled}
                    className="w-full sm:w-auto bg-white border border-[#E57373] text-[#E57373] font-bold py-3 px-4 rounded-lg hover:bg-rose-50 transition-colors duration-300 disabled:bg-gray-200 disabled:text-gray-400 disabled:border-gray-300 disabled:cursor-not-allowed flex items-center justify-center shadow-md hover:shadow-lg"
                >
                    <UploadIcon />
                    <span className="ml-2">Tải Lên File</span>
                </button>
                <button
                    onClick={onSubmit}
                    disabled={isDisabled || (!value.trim() && !selectedFile)}
                    className="flex-grow bg-[#E57373] text-white font-bold py-3 px-4 rounded-lg hover:bg-rose-600 transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Đang xử lý...
                        </>
                    ) : (
                        "Tổng Hợp Ngay"
                    )}
                </button>
            </div>
        </div>
    );
};

export default InputArea;
