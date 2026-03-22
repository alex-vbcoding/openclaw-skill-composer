'use client';

import React, { useState, useEffect } from 'react';
import { Node } from 'reactflow';
import { X, Settings, Trash2 } from 'lucide-react';

interface NodeEditorProps {
  node: Node;
  onUpdate: (data: any) => void;
  onClose: () => void;
}

export default function NodeEditor({ node, onUpdate, onClose }: NodeEditorProps) {
  const [config, setConfig] = useState(node.data.config || {});
  const [label, setLabel] = useState(node.data.label || '');

  useEffect(() => {
    setConfig(node.data.config || {});
    setLabel(node.data.label || '');
  }, [node]);

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onUpdate({ config: newConfig });
  };

  const handleLabelChange = (newLabel: string) => {
    setLabel(newLabel);
    onUpdate({ label: newLabel });
  };

  const renderConfigField = (key: string, value: any) => {
    const fieldType = typeof value;

    if (fieldType === 'boolean') {
      return (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value}
            onChange={(e) => handleConfigChange(key, e.target.checked)}
            className="rounded"
          />
          <span className="text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
        </label>
      );
    }

    if (fieldType === 'number') {
      return (
        <div>
          <label className="block text-sm font-medium mb-1 capitalize">
            {key.replace(/([A-Z])/g, ' $1').trim()}
          </label>
          <input
            type="number"
            value={value}
            onChange={(e) => handleConfigChange(key, parseFloat(e.target.value))}
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      );
    }

    // String (default) - use textarea for multi-line fields
    const isMultiline = key.includes('command') || key.includes('transform') || key.includes('condition');

    return (
      <div>
        <label className="block text-sm font-medium mb-1 capitalize">
          {key.replace(/([A-Z])/g, ' $1').trim()}
        </label>
        {isMultiline ? (
          <textarea
            value={value}
            onChange={(e) => handleConfigChange(key, e.target.value)}
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            rows={4}
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => handleConfigChange(key, e.target.value)}
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings size={20} />
          <h3 className="font-bold">Node Configuration</h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Node Label */}
        <div>
          <label className="block text-sm font-medium mb-1">Node Label</label>
          <input
            type="text"
            value={label}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Node Info */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm">
          <div className="font-medium mb-1">Node Type</div>
          <div className="text-gray-700">{node.type || 'skill'}</div>
          {node.data.category && (
            <>
              <div className="font-medium mt-2 mb-1">Category</div>
              <div className="text-gray-700">{node.data.category}</div>
            </>
          )}
          {node.data.description && (
            <>
              <div className="font-medium mt-2 mb-1">Description</div>
              <div className="text-gray-700">{node.data.description}</div>
            </>
          )}
        </div>

        {/* Inputs */}
        {node.data.inputs && node.data.inputs.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Inputs</h4>
            <div className="space-y-2">
              {node.data.inputs.map((input: any, idx: number) => (
                <div key={idx} className="p-2 bg-gray-50 rounded text-sm">
                  <div className="font-medium">{input.name}</div>
                  <div className="text-gray-600 text-xs">{input.type}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Outputs */}
        {node.data.outputs && node.data.outputs.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Outputs</h4>
            <div className="space-y-2">
              {node.data.outputs.map((output: any, idx: number) => (
                <div key={idx} className="p-2 bg-gray-50 rounded text-sm">
                  <div className="font-medium">{output.name}</div>
                  <div className="text-gray-600 text-xs">{output.type}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Configuration */}
        {Object.keys(config).length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Configuration</h4>
            <div className="space-y-3">
              {Object.entries(config).map(([key, value]) => (
                <div key={key}>{renderConfigField(key, value)}</div>
              ))}
            </div>
          </div>
        )}

        {/* Trigger-specific config */}
        {node.type === 'trigger' && (
          <div>
            <label className="block text-sm font-medium mb-1">Trigger Configuration</label>
            <input
              type="text"
              value={node.data.trigger || ''}
              onChange={(e) => onUpdate({ trigger: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 0 9 * * * (cron)"
            />
          </div>
        )}

        {/* Condition-specific config */}
        {node.type === 'condition' && (
          <div>
            <label className="block text-sm font-medium mb-1">Condition Expression</label>
            <textarea
              value={node.data.condition || ''}
              onChange={(e) => onUpdate({ condition: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              placeholder="e.g., input.value > 100"
              rows={3}
            />
            <div className="text-xs text-gray-500 mt-1">
              Use JavaScript expression. Available: input, context
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t bg-gray-50">
        <button
          onClick={onClose}
          className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded flex items-center justify-center gap-2"
        >
          <Trash2 size={16} />
          Delete Node
        </button>
      </div>
    </div>
  );
}
