import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

const renderTextWithFormatting = (text: string) => {
    return text.split(/(\*\*.*?\*\*)/g).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i} className="font-bold text-[#E57373]">{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};


const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const renderLine = (line: string, index: number) => {
    if (line.startsWith('#### ')) {
      return <h4 key={index} className="text-lg font-semibold mt-3 mb-1 text-rose-500">{renderTextWithFormatting(line.substring(5))}</h4>;
    }
    if (line.startsWith('### ')) {
      return <h3 key={index} className="text-xl font-semibold mt-4 mb-2 text-rose-600">{renderTextWithFormatting(line.substring(4))}</h3>;
    }
    if (line.startsWith('## ')) {
      return <h2 key={index} className="text-2xl font-bold mt-6 mb-3 border-b-2 border-rose-200 pb-2 text-rose-700">{renderTextWithFormatting(line.substring(3))}</h2>;
    }
     if (line.startsWith('> ')) {
      return (
        <blockquote key={index} className="border-l-4 border-pink-300 bg-pink-50 text-pink-900 p-4 my-4 rounded-r-lg">
            {renderTextWithFormatting(line.substring(2))}
        </blockquote>
      );
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      return <li key={index}>{renderTextWithFormatting(line.substring(2))}</li>;
    }
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        return null; // Handled by table logic
    }
    if (line.trim() === '') {
        return <br key={index} />;
    }

    return <p key={index} className="my-2">{renderTextWithFormatting(line)}</p>;
  };
  
  const renderTable = (tableLines: string[], startIndex: number) => {
    if (tableLines.length < 2) return null; // A valid table needs at least a header and a separator line.
    const headers = tableLines[0].split('|').map(h => h.trim()).filter(Boolean);
    const rows = tableLines.slice(2).map(rowLine => rowLine.split('|').map(c => c.trim()).filter(Boolean));

    return (
      <div key={`table-${startIndex}`} className="overflow-x-auto my-6 rounded-lg border border-rose-200 shadow-sm">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-rose-50">
              {headers.map((header, i) => (
                <th key={i} className="border-b-2 border-rose-200 px-4 py-3 text-left font-semibold text-rose-800 tracking-wider">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="bg-white hover:bg-rose-50/50 border-b border-rose-100 last:border-b-0">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 text-gray-700">{renderTextWithFormatting(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };


  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inList = false;
  let isTable = false;
  let tableLines: string[] = [];
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    // Table detection
    if (trimmedLine.startsWith('|') && trimmedLine.endsWith('|')) {
        if (!isTable) {
            isTable = true;
        }
        tableLines.push(line);
    } else {
        if (isTable) {
            elements.push(renderTable(tableLines, index - tableLines.length));
            tableLines = [];
            isTable = false;
        }
        
        const isListItem = trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ');
        if (isListItem && !inList) {
            inList = true;
            elements.push(<ul key={`ul-start-${index}`} className="list-disc pl-5 space-y-2 my-3"> {renderLine(line, index)} </ul>);
        } else if (isListItem && inList) {
            const lastElement = elements[elements.length - 1];
            if (React.isValidElement<{ children: React.ReactNode }>(lastElement) && lastElement.type === 'ul') {
                const newChildren = [
                    ...React.Children.toArray(lastElement.props.children),
                    renderLine(line, index)
                ];
                 elements[elements.length - 1] = React.cloneElement(
                    lastElement,
                    { children: newChildren }
                );
            }
        } else {
            inList = false;
            elements.push(renderLine(line, index));
        }
    }
  });

  if (isTable) {
      elements.push(renderTable(tableLines, lines.length - tableLines.length));
  }

  return <>{elements}</>;
};

export default MarkdownRenderer;