'use client';

import React, { useState, useMemo } from 'react';
import { Node, Edge } from 'reactflow';
import { X, Copy, Download } from 'lucide-react';
import prettier from 'prettier/standalone';
import parserTypeScript from 'prettier/parser-typescript';

interface ExportDialogProps {
  nodes: Node[];
  edges: Edge[];
  onClose: () => void;
}

type ExportFormat = 'typescript' | 'javascript' | 'yaml' | 'json';

export default function ExportDialog({ nodes, edges, onClose }: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>('typescript');
  const [copied, setCopied] = useState(false);

  const generateCode = useMemo(() => {
    if (format === 'json') {
      return JSON.stringify({ nodes, edges }, null, 2);
    }

    if (format === 'yaml') {
      return generateYAML();
    }

    return generateTypeScript(format === 'typescript');
  }, [format, nodes, edges]);

  function generateTypeScript(includeTypes: boolean): string {
    const code = `
${includeTypes ? `
interface WorkflowInput {
  [key: string]: any;
}

interface WorkflowContext {
  [key: string]: any;
}
` : ''}

${includeTypes ? 'export async function' : 'async function'} workflow(input${includeTypes ? ': WorkflowInput' : ''}, context${includeTypes ? ': WorkflowContext = {}' : ' = {}'}) {
  ${generateWorkflowSteps()}
}

${includeTypes ? 'export default workflow;' : 'module.exports = workflow;'}
`;

    try {
      return prettier.format(code, {
        parser: 'typescript',
        plugins: [parserTypeScript],
        semi: true,
        singleQuote: true,
        trailingComma: 'es5',
      });
    } catch {
      return code;
    }
  }

  function generateWorkflowSteps(): string {
    // Build execution order from edges
    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const steps: string[] = [];

    // Find trigger/start nodes
    const startNodes = nodes.filter(n => n.type === 'trigger' || !edges.some(e => e.target === n.id));
    
    // Simple linear execution for demo
    nodes.forEach((node, idx) => {
      if (node.type === 'trigger') return;

      const varName = `step${idx}`;
      const config = node.data.config || {};
      
      switch (node.data.label) {
        case 'Web Fetch':
          steps.push(`  const ${varName} = await webFetch({ url: ${JSON.stringify(config.url || 'input.url')} });`);
          break;
        case 'Web Search':
          steps.push(`  const ${varName} = await webSearch({ query: ${JSON.stringify(config.query || 'input.query')} });`);
          break;
        case 'Execute Command':
          steps.push(`  const ${varName} = await exec({ command: ${JSON.stringify(config.command || 'echo "hello"')} });`);
          break;
        case 'Send Message':
          steps.push(`  await sendMessage({ target: ${JSON.stringify(config.target)}, message: ${JSON.stringify(config.message || 'step' + (idx - 1))} });`);
          break;
        case 'Transform':
          steps.push(`  const ${varName} = (${config.transform || 'data => data'})(step${idx - 1});`);
          break;
        case 'Condition':
          steps.push(`  if (${config.condition || 'true'}) {`);
          steps.push(`    // True branch`);
          steps.push(`  } else {`);
          steps.push(`    // False branch`);
          steps.push(`  }`);
          break;
        default:
          steps.push(`  const ${varName} = await executeSkill('${node.data.label}', ${JSON.stringify(config)});`);
      }
    });

    if (steps.length === 0) {
      return '  // Add skills to your workflow to generate code\n  console.log("Empty workflow");';
    }

    return steps.join('\n');
  }

  function generateYAML(): string {
    const workflow = {
      name: 'My Workflow',
      version: '1.0',
      triggers: nodes.filter(n => n.type === 'trigger').map(n => ({
        type: n.data.trigger,
        config: n.data.config,
      })),
      steps: nodes.filter(n => n.type !== 'trigger').map((n, idx) => ({
        id: `step${idx}`,
        skill: n.data.label,
        config: n.data.config,
      })),
      connections: edges.map(e => ({
        from: e.source,
        to: e.target,
      })),
    };

    return Object.entries(workflow)
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return `${key}:\n${value.map(item => 
            `  - ${JSON.stringify(item).replace(/^{|}$/g, '').replace(/,/g, '\n    ')}`
          ).join('\n')}`;
        }
        return `${key}: ${JSON.stringify(value)}`;
      })
      .join('\n');
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generateCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const extension = format === 'yaml' ? 'yml' : format === 'json' ? 'json' : format === 'typescript' ? 'ts' : 'js';
    const blob = new Blob([generateCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow.${extension}`;
    a.click();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold">Export Workflow</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Format Selector */}
        <div className="p-4 border-b flex gap-2">
          {(['typescript', 'javascript', 'yaml', 'json'] as ExportFormat[]).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setFormat(fmt)}
              className={`px-4 py-2 rounded capitalize ${
                format === fmt
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        {/* Code Preview */}
        <div className="flex-1 overflow-auto p-4 bg-gray-900">
          <pre className="text-sm text-gray-100 font-mono">
            <code>{generateCode}</code>
          </pre>
        </div>

        {/* Actions */}
        <div className="p-4 border-t flex gap-2 justify-end">
          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded flex items-center gap-2"
          >
            <Copy size={16} />
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded flex items-center gap-2"
          >
            <Download size={16} />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
