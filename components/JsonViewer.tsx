import React from 'react';
import { CollapsibleSection } from './CollapsibleSection';

interface JsonViewerProps {
    jsonString: string;
}

const syntaxHighlight = (json: string) => {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
        let cls = 'text-green-400'; // number
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'text-purple-400'; // key
            } else {
                cls = 'text-yellow-400'; // string
            }
        } else if (/true|false/.test(match)) {
            cls = 'text-blue-400'; // boolean
        } else if (/null/.test(match)) {
            cls = 'text-gray-500'; // null
        }
        return `<span class="${cls}">${match}</span>`;
    });
};

const JsonCodeBlock: React.FC<{ data: object }> = ({ data }) => {
    const formatted = JSON.stringify(data, null, 2);
    const highlighted = syntaxHighlight(formatted);
    return (
        <pre className="text-left text-sm whitespace-pre-wrap break-all p-2 bg-gray-900 rounded-md">
            <code dangerouslySetInnerHTML={{ __html: highlighted }} />
        </pre>
    );
};


export const JsonViewer: React.FC<JsonViewerProps> = ({ jsonString }) => {
    try {
        const parsedJson = JSON.parse(jsonString);
        const { shots, ...mainData } = parsedJson;
        const hasShots = Array.isArray(shots) && shots.length > 0;

        return (
            <div>
                <CollapsibleSection title="Chung & Siêu dữ liệu" defaultOpen={true}>
                    <JsonCodeBlock data={mainData} />
                </CollapsibleSection>

                {hasShots && shots.map((shot: any, index: number) => (
                    <CollapsibleSection key={shot.id || index} title={`Cảnh ${index + 1}`}>
                        <JsonCodeBlock data={shot} />
                    </CollapsibleSection>
                ))}
            </div>
        );
    } catch (e) {
        // If it's not valid JSON, display as is.
        return (
            <pre className="text-left text-sm whitespace-pre-wrap break-all p-4 bg-gray-900 rounded-md text-red-400">
                <code>{jsonString}</code>
            </pre>
        );
    }
};