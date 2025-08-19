import React, { useState, useRef } from 'react';
import { UploadIcon, ClearIcon, FileIcon, CloseIcon } from './Icons';
import { parsePdf, parseDocx, parseXlsx } from '../services/fileParser';

interface InputModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (text: string, file: File | null) => void;
    isLoading: boolean;
}

const InputModal: React.FC<InputModalProps> = ({ isOpen, onClose, onSubmit, isLoading }) => {
    const [inputText, setInputText] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isParsing, setIsParsing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isDisabled = isLoading || isParsing;

    const resetState = () => {
        setInputText('');
        setSelectedFile(null);
        setIsParsing(false);
        setError(null);
    };

    const handleClose = () => {
        resetState();
        onClose();
    };

    const handleSubmit = () => {
        if (!inputText.trim() && !selectedFile) {
            setError('Vui lòng nhập tài liệu hoặc tải lên một file.');
            return;
        }
        onSubmit(inputText, selectedFile);
        // Don't reset state here, wait for submission to finish
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (file: File | null) => {
        if (!file) {
            setSelectedFile(null);
            return;
        }

        const allowedTypes = [
            'text/plain', 'image/png', 'image/jpeg', 'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        if (!allowedTypes.includes(file.type)) {
            setError('Loại file không được hỗ trợ.');
            setSelectedFile(null);
            return;
        }
        
        setError(null);

        if (file.type.startsWith('image/')) {
            setSelectedFile(file);
            setInputText(''); // Clear text when an image is selected
            return;
        }

        setIsParsing(true);
        setSelectedFile(file);
        setInputText(`Đang đọc file: ${file.name}...`);

        try {
            let extractedText = '';
            switch (file.type) {
                case 'text/plain':
                    extractedText = await file.text();
                    break;
                case 'application/pdf':
                    extractedText = await parsePdf(file);
                    break;
                case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
                    extractedText = await parseDocx(file);
                    break;
                case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
                    extractedText = await parseXlsx(file);
                    break;
                default:
                    throw new Error('Loại file không được hỗ trợ.');
            }
            setInputText(extractedText);
            setSelectedFile(null); // File content is now in inputText
        } catch (err) {
            const errorMessage = err instanceof Error ? `Lỗi đọc file: ${err.message}` : 'Không thể đọc nội dung từ file.';
            setError(errorMessage);
            setInputText('');
            setSelectedFile(null);
        } finally {
            setIsParsing(false);
        }
    };


    const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] || null;
        handleFileChange(file);
        if (event.target) {
            event.target.value = '';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-center justify-center p-4 animate-fade-in" onClick={handleClose}>
            <div className="bg-white p-6 rounded-lg shadow-2xl flex flex-col w-full max-w-2xl max-h-[90vh] transform transition-transform duration-300 scale-95 animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Tạo bài học mới</h2>
                    <button onClick={handleClose} className="p-2 rounded-full hover:bg-gray-100" aria-label="Đóng">
                        <CloseIcon />
                    </button>
                </div>
                
                <div className="relative flex-grow flex flex-col min-h-[250px]">
                    <textarea
                        value={inputText}
                        onChange={(e) => {
                           setInputText(e.target.value);
                           if (selectedFile) setSelectedFile(null);
                        }}
                        placeholder="Dán toàn bộ nội dung tài liệu của bạn vào đây, hoặc tải file lên..."
                        className="w-full flex-grow p-4 border border-[#CED4DA] rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#E57373] focus:border-transparent transition-shadow duration-300"
                        disabled={isDisabled}
                    />
                </div>

                {selectedFile && !isParsing && (
                    <div className="my-3 flex items-center justify-between bg-rose-50 text-rose-800 text-sm font-medium px-4 py-2 rounded-lg border border-rose-200">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <FileIcon />
                            <span className="truncate" title={selectedFile.name}>{selectedFile.name}</span>
                        </div>
                        <button onClick={() => handleFileChange(null)} className="ml-2 text-rose-500 hover:text-rose-700" disabled={isDisabled}>
                           <ClearIcon />
                        </button>
                    </div>
                )}
                
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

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
                        className="w-full sm:w-auto bg-white border border-[#E57373] text-[#E57373] font-bold py-3 px-4 rounded-lg hover:bg-rose-50 transition-colors duration-300 disabled:bg-gray-200 disabled:text-gray-400 disabled:border-gray-300 flex items-center justify-center shadow-md"
                    >
                        <UploadIcon />
                        <span className="ml-2">Tải Lên File</span>
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isDisabled || (!inputText.trim() && !selectedFile)}
                        className="flex-grow bg-[#E57373] text-white font-bold py-3 px-4 rounded-lg hover:bg-rose-600 transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center shadow-lg"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Đang xử lý...
                            </>
                        ) : isParsing ? 'Đang đọc file...' : 'Tổng Hợp Ngay'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InputModal;
