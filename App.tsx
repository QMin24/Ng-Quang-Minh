import React, { useState, useEffect } from 'react';
import type { Chat } from '@google/genai';

import Header from './components/Header';
import InputArea from './components/InputArea';
import OutputArea from './components/OutputArea';
import HistorySidebar from './components/HistorySidebar';
import InputModal from './components/InputModal';
import { summarizeMedicalText, summarizeMedicalImage, startChat, continueChat } from './services/geminiService';
import { getHistory, addHistoryItem, type HistoryItem } from './services/historyService';

export interface Message {
    role: 'user' | 'model';
    text: string;
}

const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const App: React.FC = () => {
    const [inputText, setInputText] = useState<string>('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [outputText, setOutputText] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isParsing, setIsParsing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [chatSession, setChatSession] = useState<Chat | null>(null);
    const [chatHistory, setChatHistory] = useState<Message[]>([]);
    const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

    const [isInputCollapsed, setIsInputCollapsed] = useState<boolean>(false);
    const [isHistoryVisible, setIsHistoryVisible] = useState<boolean>(false);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [isInputModalVisible, setIsInputModalVisible] = useState<boolean>(false);

    useEffect(() => {
        setHistory(getHistory());
    }, []);

    const handleFileChange = (file: File | null) => {
        setSelectedFile(file);
        if (file) {
            setInputText(`Đã chọn file: ${file.name}`);
        } else {
            setInputText('');
        }
        setError(null);
    };

    const handleSummarize = async (textToSummarize: string, fileToSummarize: File | null) => {
        if (!textToSummarize.trim() && !fileToSummarize) {
            setError('Vui lòng nhập tài liệu hoặc tải lên một file.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setOutputText('');
        setChatHistory([]);
        setChatSession(null);
        setIsInputModalVisible(false); // Close modal if open

        try {
            let summary = '';
            let documentContext = textToSummarize;
            let snippet = '';

            if (fileToSummarize) {
                if (fileToSummarize.type.startsWith('image/')) {
                    const base64String = await getBase64(fileToSummarize);
                    summary = await summarizeMedicalImage(base64String, fileToSummarize.type);
                    documentContext = "Nội dung được trích xuất từ một hình ảnh.";
                    snippet = `Hình ảnh: ${fileToSummarize.name}`;
                } else {
                    // This path is for the initial load where file content is pre-loaded into inputText
                    summary = await summarizeMedicalText(textToSummarize);
                    snippet = textToSummarize.substring(0, 100) + '...';
                }
            } else {
                summary = await summarizeMedicalText(textToSummarize);
                snippet = textToSummarize.substring(0, 100) + '...';
            }
            
            setOutputText(summary);
            setInputText(documentContext);
            setIsInputCollapsed(true);

            const newHistory = addHistoryItem({
                inputTextSnippet: snippet,
                fullInputText: documentContext,
                outputText: summary,
            });
            setHistory(newHistory);

        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? `Lỗi xử lý: ${err.message}` : 'Đã có lỗi xảy ra. Vui lòng thử lại.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = async (message: string) => {
        if (!message.trim()) return;

        const userMessage: Message = { role: 'user', text: message };
        setChatHistory(prev => [...prev, userMessage]);
        setIsChatLoading(true);

        try {
            if (chatSession) {
                const modelResponse = await continueChat(chatSession, message);
                const modelMessage: Message = { role: 'model', text: modelResponse };
                setChatHistory(prev => [...prev, modelMessage]);
            } else {
                const { answer, chat } = await startChat(inputText, outputText, message);
                setChatSession(chat);
                const modelMessage: Message = { role: 'model', text: answer };
                setChatHistory(prev => [...prev, modelMessage]);
            }
        } catch (err) {
            console.error("Chat Error:", err);
            const errorMessage: Message = { role: 'model', text: "Xin lỗi, tôi gặp lỗi khi xử lý câu hỏi của bạn. Vui lòng thử lại." };
            setChatHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsChatLoading(false);
        }
    };

    const handleSelectHistory = (item: HistoryItem) => {
        setInputText(item.fullInputText);
        setOutputText(item.outputText);
        setIsInputCollapsed(true);
        setChatHistory([]);
        setChatSession(null);
        setError(null);
        setSelectedFile(null);
        setIsHistoryVisible(false);
    };

    const handleToggleHistory = () => {
        setIsHistoryVisible(prev => !prev);
    };

    const handleOpenInputModal = () => {
        setIsInputModalVisible(true);
    };
    
    return (
        <div className="min-h-screen bg-[#F8F9FA] text-[#212529]">
            <Header onToggleHistory={handleToggleHistory} />
            <HistorySidebar
                isVisible={isHistoryVisible}
                historyItems={history}
                onSelectItem={handleSelectHistory}
                onClose={() => setIsHistoryVisible(false)}
            />
             <InputModal 
                isOpen={isInputModalVisible}
                onClose={() => setIsInputModalVisible(false)}
                onSubmit={handleSummarize}
                isLoading={isLoading}
            />
            <main className="p-4 md:p-8">
                <div className={`grid grid-cols-1 ${isInputCollapsed ? 'lg:grid-cols-4' : 'lg:grid-cols-2'} gap-8 max-w-7xl mx-auto transition-all duration-500`}>
                    <div className={`${isInputCollapsed ? 'lg:col-span-1' : 'lg:col-span-1'}`}>
                        <InputArea
                            value={inputText}
                            onChange={(e) => {
                                setInputText(e.target.value);
                                if (selectedFile) setSelectedFile(null);
                            }}
                            onSubmit={() => handleSummarize(inputText, selectedFile)}
                            isLoading={isLoading}
                            isParsing={isParsing} // Note: parsing for initial view is not implemented in this flow
                            selectedFile={selectedFile}
                            onFileChange={handleFileChange}
                            isCollapsed={isInputCollapsed}
                            onStartNew={handleOpenInputModal}
                        />
                    </div>
                    <div className={`${isInputCollapsed ? 'lg:col-span-3' : 'lg:col-span-1'}`}>
                        <OutputArea
                            content={outputText}
                            isLoading={isLoading}
                            error={error}
                            chatHistory={chatHistory}
                            isChatLoading={isChatLoading}
                            onSendMessage={handleSendMessage}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
