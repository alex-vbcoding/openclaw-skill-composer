'use client';

import React, { useCallback, useState } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Background,
  Controls,
  MiniMap,
  Connection,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import SkillLibrary from '@/components/SkillLibrary';
import NodeEditor from '@/components/NodeEditor';
import ExportDialog from '@/components/ExportDialog';
import { Download, Play, Save, Upload } from 'lucide-react';

// Custom node types for different skill categories
const nodeTypes = {
  skill: SkillNode,
  trigger: TriggerNode,
  condition: ConditionNode,
};

function SkillNode({ data }: any) {
  return (
    <div className="px-4 py-2 shadow-lg rounded-lg border-2 border-blue-500 bg-white min-w-[200px]">
      <div className="flex items-center justify-between mb-2">
        <div className="font-bold text-sm">{data.label}</div>
        <div className="text-xs bg-blue-100 px-2 py-1 rounded">{data.category}</div>
      </div>
      {data.description && (
        <div className="text-xs text-gray-500 mb-2">{data.description}</div>
      )}
      <div className="flex justify-between text-xs text-gray-600">
        <span>Inputs: {data.inputs?.length || 0}</span>
        <span>Outputs: {data.outputs?.length || 0}</span>
      </div>
    </div>
  );
}

function TriggerNode({ data }: any) {
  return (
    <div className="px-4 py-2 shadow-lg rounded-lg border-2 border-green-500 bg-green-50 min-w-[180px]">
      <div className="font-bold text-sm mb-1">▶ {data.label}</div>
      <div className="text-xs text-gray-600">{data.trigger}</div>
    </div>
  );
}

function ConditionNode({ data }: any) {
  return (
    <div className="px-4 py-2 shadow-lg rounded-lg border-2 border-yellow-500 bg-yellow-50 min-w-[180px]">
      <div className="font-bold text-sm mb-1">⚡ {data.label}</div>
      <div className="text-xs text-gray-600">{data.condition || 'Configure condition'}</div>
    </div>
  );
}

export default function Home() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [showExport, setShowExport] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => {
      const edge = {
        ...params,
        type: 'smoothstep',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed },
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    [setEdges]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const addSkillNode = useCallback(
    (skill: any) => {
      const newNode: Node = {
        id: `node-${Date.now()}`,
        type: skill.type || 'skill',
        position: { x: Math.random() * 500, y: Math.random() * 500 },
        data: { ...skill },
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes]
  );

  const updateNodeData = useCallback(
    (nodeId: string, data: any) => {
      setNodes((nds) =>
        nds.map((node) => (node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node))
      );
    },
    [setNodes]
  );

  const saveWorkflow = useCallback(() => {
    const workflow = { nodes, edges };
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.ocw';
    a.click();
  }, [nodes, edges]);

  const loadWorkflow = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const workflow = JSON.parse(e.target?.result as string);
          setNodes(workflow.nodes || []);
          setEdges(workflow.edges || []);
        } catch (error) {
          alert('Invalid workflow file');
        }
      };
      reader.readAsText(file);
    }
  }, [setNodes, setEdges]);

  const runWorkflow = useCallback(() => {
    // Simulate workflow execution
    alert('Workflow execution simulation:\n\n' + 
          `Total nodes: ${nodes.length}\n` +
          `Total connections: ${edges.length}\n\n` +
          'In production, this would execute the workflow against your OpenClaw instance.');
  }, [nodes, edges]);

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gray-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">🎼 Skill Composer</h1>
          <div className="text-sm text-gray-400">
            {nodes.length} nodes · {edges.length} connections
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={runWorkflow}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded flex items-center gap-2"
          >
            <Play size={16} /> Test Run
          </button>
          <button
            onClick={saveWorkflow}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded flex items-center gap-2"
          >
            <Save size={16} /> Save
          </button>
          <label className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded flex items-center gap-2 cursor-pointer">
            <Upload size={16} /> Load
            <input type="file" accept=".ocw,.json" onChange={loadWorkflow} className="hidden" />
          </label>
          <button
            onClick={() => setShowExport(true)}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded flex items-center gap-2"
          >
            <Download size={16} /> Export Code
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Skill Library Sidebar */}
        <aside className="w-80 bg-gray-50 border-r overflow-y-auto">
          <SkillLibrary onAddSkill={addSkillNode} />
        </aside>

        {/* Canvas */}
        <main className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-gray-100"
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </main>

        {/* Node Editor Sidebar */}
        {selectedNode && (
          <aside className="w-96 bg-white border-l overflow-y-auto">
            <NodeEditor
              node={selectedNode}
              onUpdate={(data) => updateNodeData(selectedNode.id, data)}
              onClose={() => setSelectedNode(null)}
            />
          </aside>
        )}
      </div>

      {/* Export Dialog */}
      {showExport && (
        <ExportDialog
          nodes={nodes}
          edges={edges}
          onClose={() => setShowExport(false)}
        />
      )}
    </div>
  );
}
