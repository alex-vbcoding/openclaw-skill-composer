'use client';

import React, { useState } from 'react';
import { Search, Plus, Zap, Code, Globe, MessageSquare, Database } from 'lucide-react';

const SKILL_CATEGORIES = [
  {
    name: 'Triggers',
    icon: Zap,
    skills: [
      {
        type: 'trigger',
        label: 'Webhook',
        description: 'HTTP webhook trigger',
        trigger: 'HTTP POST',
        category: 'Trigger',
      },
      {
        type: 'trigger',
        label: 'Schedule',
        description: 'Cron-based trigger',
        trigger: 'Cron schedule',
        category: 'Trigger',
      },
      {
        type: 'trigger',
        label: 'Message',
        description: 'Incoming message',
        trigger: 'New message',
        category: 'Trigger',
      },
    ],
  },
  {
    name: 'Web',
    icon: Globe,
    skills: [
      {
        label: 'Web Fetch',
        description: 'Fetch web page content',
        category: 'Web',
        inputs: [{ name: 'url', type: 'string' }],
        outputs: [{ name: 'content', type: 'string' }],
        config: {
          url: '',
          extractMode: 'markdown',
        },
      },
      {
        label: 'Web Search',
        description: 'Search with Brave API',
        category: 'Web',
        inputs: [{ name: 'query', type: 'string' }],
        outputs: [{ name: 'results', type: 'array' }],
        config: {
          query: '',
          count: 10,
        },
      },
      {
        label: 'Browser Action',
        description: 'Control browser automation',
        category: 'Web',
        inputs: [{ name: 'action', type: 'string' }],
        outputs: [{ name: 'result', type: 'object' }],
        config: {
          action: 'navigate',
          url: '',
        },
      },
    ],
  },
  {
    name: 'System',
    icon: Code,
    skills: [
      {
        label: 'Execute Command',
        description: 'Run shell command',
        category: 'System',
        inputs: [{ name: 'command', type: 'string' }],
        outputs: [{ name: 'stdout', type: 'string' }],
        config: {
          command: '',
          workdir: '',
        },
      },
      {
        label: 'Read File',
        description: 'Read file contents',
        category: 'System',
        inputs: [{ name: 'path', type: 'string' }],
        outputs: [{ name: 'content', type: 'string' }],
        config: {
          path: '',
        },
      },
      {
        label: 'Write File',
        description: 'Write to file',
        category: 'System',
        inputs: [{ name: 'content', type: 'string' }],
        outputs: [],
        config: {
          path: '',
          content: '',
        },
      },
    ],
  },
  {
    name: 'Communication',
    icon: MessageSquare,
    skills: [
      {
        label: 'Send Message',
        description: 'Send Telegram/Discord message',
        category: 'Communication',
        inputs: [{ name: 'message', type: 'string' }],
        outputs: [],
        config: {
          target: '',
          message: '',
        },
      },
      {
        label: 'Text to Speech',
        description: 'Convert text to audio',
        category: 'Communication',
        inputs: [{ name: 'text', type: 'string' }],
        outputs: [{ name: 'audio', type: 'buffer' }],
        config: {
          text: '',
          voice: 'default',
        },
      },
    ],
  },
  {
    name: 'Data',
    icon: Database,
    skills: [
      {
        label: 'Transform',
        description: 'Transform data with JS',
        category: 'Data',
        inputs: [{ name: 'data', type: 'any' }],
        outputs: [{ name: 'result', type: 'any' }],
        config: {
          transform: 'return data;',
        },
      },
      {
        label: 'Filter',
        description: 'Filter array items',
        category: 'Data',
        inputs: [{ name: 'items', type: 'array' }],
        outputs: [{ name: 'filtered', type: 'array' }],
        config: {
          condition: 'item => true',
        },
      },
      {
        label: 'Condition',
        type: 'condition',
        description: 'Conditional branching',
        category: 'Logic',
        inputs: [{ name: 'value', type: 'any' }],
        outputs: [{ name: 'true', type: 'any' }, { name: 'false', type: 'any' }],
        config: {
          condition: '',
        },
      },
    ],
  },
];

interface SkillLibraryProps {
  onAddSkill: (skill: any) => void;
}

export default function SkillLibrary({ onAddSkill }: SkillLibraryProps) {
  const [search, setSearch] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>('Web');

  const filteredCategories = SKILL_CATEGORIES.map((category) => ({
    ...category,
    skills: category.skills.filter((skill) =>
      skill.label.toLowerCase().includes(search.toLowerCase()) ||
      skill.description.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((category) => category.skills.length > 0);

  return (
    <div className="p-4 h-full flex flex-col">
      <h2 className="text-lg font-bold mb-4">Skill Library</h2>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredCategories.map((category) => {
          const Icon = category.icon;
          const isExpanded = expandedCategory === category.name;

          return (
            <div key={category.name} className="border rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : category.name)}
                className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 flex items-center justify-between font-medium"
              >
                <div className="flex items-center gap-2">
                  <Icon size={18} />
                  <span>{category.name}</span>
                </div>
                <span className="text-sm text-gray-500">{category.skills.length}</span>
              </button>

              {isExpanded && (
                <div className="p-2 space-y-2">
                  {category.skills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white border rounded hover:shadow-md transition-shadow cursor-move group"
                      draggable
                      onDragEnd={() => onAddSkill(skill)}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div className="font-medium text-sm">{skill.label}</div>
                        <button
                          onClick={() => onAddSkill(skill)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:text-blue-800"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <div className="text-xs text-gray-600">{skill.description}</div>
                      {skill.inputs && (
                        <div className="text-xs text-gray-500 mt-1">
                          {skill.inputs.length} input{skill.inputs.length !== 1 ? 's' : ''} →{' '}
                          {skill.outputs?.length || 0} output{skill.outputs?.length !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Help Text */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-gray-700">
        <strong>Tip:</strong> Drag skills onto the canvas or click the + button to add them to your workflow.
      </div>
    </div>
  );
}
