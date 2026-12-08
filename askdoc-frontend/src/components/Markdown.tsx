interface MarkdownProps {
  content: string;
}

function Heading({ level, children }: { level: number; children: React.ReactNode }) {
  const className = `font-semibold mt-4 mb-2 ${level === 1 ? 'text-2xl' : level === 2 ? 'text-xl' : 'text-lg'}`;
  switch (level) {
    case 1:
      return <h1 className={className}>{children}</h1>;
    case 2:
      return <h2 className={className}>{children}</h2>;
    case 3:
      return <h3 className={className}>{children}</h3>;
    case 4:
      return <h4 className={className}>{children}</h4>;
    case 5:
      return <h5 className={className}>{children}</h5>;
    case 6:
      return <h6 className={className}>{children}</h6>;
    default:
      return <h3 className={className}>{children}</h3>;
  }
}

export function Markdown({ content }: MarkdownProps) {
  const parseMarkdown = (text: string): React.ReactNode[] => {
    const lines = text.split('\n');
    const nodes: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBlockContent = '';
    let codeLanguage = '';
    let inList = false;
    let listItems: string[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        nodes.push(
          <ul key={`list-${nodes.length}`} className="list-disc list-inside space-y-1 ml-4">
            {listItems.map((item, idx) => (
              <li key={idx}>{parseInline(item)}</li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    const parseInline = (text: string): React.ReactNode => {
      const parts = text.split(/(\*\*.*?\*\*|__.*?__|\*.*?\*|_.*?_|`.*?`)/);
      return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
          return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={idx}>{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
          return <em key={idx}>{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return <code key={idx} className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-sm font-mono">{part.slice(1, -1)}</code>;
        }
        return <span key={idx}>{part}</span>;
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeLanguage = line.slice(3).trim();
          codeBlockContent = '';
        } else {
          inCodeBlock = false;
          nodes.push(
            <pre key={`code-${nodes.length}`} className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-2">
              <code className={`language-${codeLanguage} font-mono text-sm`}>{codeBlockContent}</code>
            </pre>
          );
        }
        continue;
      }

      if (inCodeBlock) {
        codeBlockContent += line + '\n';
        continue;
      }

      const headingMatch = line.match(/^(#{1,6})\s/);
      if (headingMatch) {
        flushList();
        const level = headingMatch[1].length;
        const text = line.replace(/^#+\s/, '');
        nodes.push(<Heading key={nodes.length} level={level}>{parseInline(text)}</Heading>);
        continue;
      }

      if (line.match(/^[\-*+]\s/) || line.match(/^\d+\.\s/)) {
        inList = true;
        listItems.push(line.replace(/^[\-*+]\s|^\d+\.\s/, ''));
        continue;
      }

      if (inList && !line.match(/^[\-*+]\s/) && !line.match(/^\d+\.\s/) && line.trim() !== '') {
        flushList();
      }

      if (line.trim() === '') {
        flushList();
        nodes.push(<br key={nodes.length} />);
        continue;
      }

      flushList();
      nodes.push(<p key={nodes.length} className="whitespace-pre-wrap">{parseInline(line)}</p>);
    }

    flushList();
    return nodes;
  };

  return <div className="prose prose-sm dark:prose-invert max-w-none">{parseMarkdown(content)}</div>;
}