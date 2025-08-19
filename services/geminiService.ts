import { GoogleGenAI, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const model = 'gemini-2.5-flash';

const getSystemInstruction = () => `Bạn là một trợ lý AI chuyên gia, được đào tạo để giúp sinh viên y khoa Việt Nam tại Đức ôn thi M2 Staatsexamen. Nhiệm vụ của bạn là nhận một tài liệu y khoa dài và chuyển đổi nó thành một bản tóm tắt siêu cô đọng, có cấu trúc và dễ nhớ bằng tiếng Việt. Sau đó, bạn sẽ trả lời các câu hỏi của người dùng dựa trên nội dung của tài liệu gốc.`;

const SUMMARIZATION_RULES = `
1.  **Mục Tiêu Chính:** Xác định chủ đề chính và chắt lọc những thông tin quan trọng nhất (high-yield) cho kỳ thi. Đặc biệt chú ý đến các cụm từ như "Kiến thức quan trọng cho thi", "Tóm tắt", "Bẫy thường gặp", "Điểm cần nhớ tuyệt đối", "Nguyên tắc vàng".

2.  **Quy Tắc Tóm Tắt:**
    *   **Định nghĩa:** Rút gọn thành 1-2 câu súc tích.
    *   **Danh sách:** Chuyển đổi các đoạn văn mô tả phân loại, nguyên nhân, triệu chứng thành danh sách gạch đầu dòng (bullet points) để dễ theo dõi.
    *   **Ngôn ngữ:** Luôn giữ lại thuật ngữ y khoa gốc (tiếng Đức hoặc tiếng Anh) trong ngoặc đơn ngay bên cạnh thuật ngữ tiếng Việt tương ứng. Ví dụ: Suy tim (Herzinsuffizienz), Nhồi máu cơ tim (Myokardinfarkt).

3.  **Tái Cấu Trúc Thông Tin:**
    *   **Tạo Bảng Tự Động:** Nếu nội dung mô tả sự so sánh (ví dụ: so sánh hai hội chứng) hoặc một hệ thống phân loại phức tạp (ví dụ: Phân loại Vaughan-Williams), hãy tự động tạo một bảng (table) để trình bày thông tin một cách trực quan và dễ so sánh. Tái tạo lại các bảng có sẵn trong văn bản gốc.

4.  **Tạo Mẹo Ghi Nhớ (Mnemonics):**
    *   **Nhận diện:** Tìm các mẹo ghi nhớ đã có sẵn.
    *   **Sáng tạo & Định dạng:** Đối với các danh sách quan trọng, hãy thử tạo một mẹo ghi nhớ mới (từ viết tắt hoặc câu dễ nhớ). **QUAN TRỌNG:** Khi bạn đưa ra một mẹo ghi nhớ, hãy đặt nó trong một khối trích dẫn bằng cách bắt đầu dòng với \`> \`. Ví dụ: \`> Mẹo: "Bệnh nhân 5M" - Mệt, Mờ mắt, Mập, Mất nước, Mê sảng.\`

5.  **Định Dạng Đầu Ra:**
    *   Sử dụng định dạng Markdown.
    *   Dùng \`##\`, \`###\`, và \`####\` cho các tiêu đề và tiêu đề phụ để tạo cấu trúc rõ ràng.
    *   Dùng \`**text**\` để in đậm các từ khóa và thuật ngữ quan trọng.
    *   Dùng \`-\` hoặc \`*\` cho danh sách gạch đầu dòng.
    *   Trình bày bảng biểu một cách rõ ràng.
`;

const buildSummarizePrompt = (text: string): string => {
    return `
${getSystemInstruction()}

Hãy tuân thủ nghiêm ngặt các quy tắc sau để TÓM TẮT tài liệu:
${SUMMARIZATION_RULES}

Dưới đây là văn bản cần tóm tắt:
---
${text}
---
`;
};

export const summarizeMedicalText = async (text: string): Promise<string> => {
    try {
        const prompt = buildSummarizePrompt(text);
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for summary:", error);
        throw new Error("Failed to get summary from AI service.");
    }
};

export const summarizeMedicalImage = async (base64Image: string, mimeType: string): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType: mimeType,
            },
        };

        const textPart = {
            text: `
${getSystemInstruction()}

Đầu tiên, hãy trích xuất toàn bộ văn bản từ hình ảnh được cung cấp.
Sau đó, dựa trên văn bản trích xuất được, hãy TÓM TẮT nó bằng tiếng Việt theo các quy tắc nghiêm ngặt sau:
${SUMMARIZATION_RULES}
`,
        };

        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, textPart] },
        });

        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for image summary:", error);
        throw new Error("Failed to get summary from the provided image.");
    }
};


export const startChat = async (document: string, summary: string, firstQuestion: string): Promise<{ answer: string; chat: Chat }> => {
    try {
        const documentContext = document === "Nội dung được trích xuất từ một hình ảnh."
            ? "Bối cảnh là một tài liệu y khoa được cung cấp dưới dạng hình ảnh. Tôi không có quyền truy cập vào hình ảnh gốc nữa, nhưng tôi có bản tóm tắt mà tôi đã tạo ra từ nó. Hãy trả lời các câu hỏi dựa trên bản tóm tắt này và kiến thức chung về y khoa của bạn."
            : `Đây là tài liệu gốc:\n\n${document}`;

        const chat = ai.chats.create({
            model: model,
            config: {
                systemInstruction: getSystemInstruction(),
            },
            history: [
                {
                    role: 'user',
                    parts: [{ text: documentContext }],
                },
                {
                    role: 'model',
                    parts: [{ text: `Cảm ơn bạn. Tôi đã đọc và hiểu tài liệu. Đây là bản tóm tắt:\n\n${summary}\n\nBây giờ, bạn có thể hỏi bất cứ điều gì về tài liệu này.` }],
                },
            ],
        });

        const response = await chat.sendMessage({ message: firstQuestion });
        return { answer: response.text, chat };
    } catch (error) {
        console.error("Error starting chat:", error);
        throw new Error("Failed to start chat session.");
    }
};

export const continueChat = async (chat: Chat, message: string): Promise<string> => {
    try {
        const response = await chat.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Error continuing chat:", error);
        throw new Error("Failed to send message to chat.");
    }
};