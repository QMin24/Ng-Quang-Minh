export interface HistoryItem {
    id: string;
    timestamp: number;
    inputTextSnippet: string;
    fullInputText: string;
    outputText: string;
}

const HISTORY_KEY = 'm2_exam_prep_history';
const MAX_HISTORY_ITEMS = 50;

export const getHistory = (): HistoryItem[] => {
    try {
        const historyJson = localStorage.getItem(HISTORY_KEY);
        if (historyJson) {
            return JSON.parse(historyJson);
        }
    } catch (error) {
        console.error("Failed to parse history from localStorage", error);
        // If parsing fails, clear the corrupted data
        localStorage.removeItem(HISTORY_KEY);
    }
    return [];
};

export const saveHistory = (history: HistoryItem[]): void => {
    try {
        const limitedHistory = history.slice(0, MAX_HISTORY_ITEMS);
        const historyJson = JSON.stringify(limitedHistory);
        localStorage.setItem(HISTORY_KEY, historyJson);
    } catch (error) {
        console.error("Failed to save history to localStorage", error);
    }
};

export const addHistoryItem = (item: Omit<HistoryItem, 'id' | 'timestamp'>): HistoryItem[] => {
    const newHistoryItem: HistoryItem = {
        ...item,
        id: new Date().toISOString() + Math.random(), // Add randomness for uniqueness
        timestamp: Date.now(),
    };

    const currentHistory = getHistory();
    // Prevent duplicates based on output text
    const isDuplicate = currentHistory.some(h => h.outputText === newHistoryItem.outputText);
    if (isDuplicate) {
        return currentHistory;
    }

    const updatedHistory = [newHistoryItem, ...currentHistory];
    saveHistory(updatedHistory);
    return updatedHistory.slice(0, MAX_HISTORY_ITEMS);
};
