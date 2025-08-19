import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

// Explicitly set the worker source to prevent errors like "No "GlobalWorkerOptions.workerSrc" specified."
// Even with the legacy build, some environments require this property to be set.
// We construct the URL dynamically using the version from the loaded library
// and point it to the same CDN (esm.sh) to ensure version compatibility and avoid cross-origin issues.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@${pdfjsLib.version}/legacy/build/pdf.worker.js`;


/**
 * Extracts text content from a PDF file.
 * @param file The PDF file.
 * @returns A promise that resolves with the extracted text.
 */
export const parsePdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        // Use 'str' property from TextItem
        text += content.items.map(item => ('str' in item ? item.str : '')).join(' ') + '\n';
    }
    return text;
};

/**
 * Extracts text content from a DOCX file.
 * @param file The DOCX file.
 * @returns A promise that resolves with the extracted text.
 */
export const parseDocx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
};

/**
 * Extracts text content from an XLSX file, converting each sheet to CSV format.
 * @param file The XLSX file.
 * @returns A promise that resolves with the extracted text.
 */
export const parseXlsx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    let fullText = '';
    workbook.SheetNames.forEach(sheetName => {
        const worksheet = workbook.Sheets[sheetName];
        fullText += `--- Bảng tính: ${sheetName} ---\n\n`;
        const csvText = XLSX.utils.sheet_to_csv(worksheet);
        fullText += csvText + '\n\n';
    });
    return fullText;
};
