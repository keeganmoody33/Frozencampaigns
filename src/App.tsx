import { useState } from 'react';
import { CampaignCanvas } from './components/CampaignCanvas';
import { Sidebar } from './components/Sidebar';
import { EmailEditor } from './components/EmailEditor';
import { VariableManager } from './components/VariableManager';
import { Analytics } from './components/Analytics';
import { ExportDialog } from './components/ExportDialog';
import { Mail, Variable, BarChart3, Download, PanelLeftClose, PanelLeft } from 'lucide-react';
import { Button } from './components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/sheet';
import { cn } from './lib/utils';

export interface EmailVariation {
  id: string;
  status?: 'active' | 'discarded' | 'winner';
  name: string;
  subject: string;
  body: string;
  salutation: string;
  signOff: string;
  variables: string[];
  synonymGroups: { [key: string]: string[] };
  analytics?: {
    sent: number;
    opened: number;
    replied: number;
    booked: number;
  };
}

export interface EmailNode {
  id: string;
  type: 'email' | 'decision' | 'action';
  label: string;
  variations?: EmailVariation[];
  position: { x: number; y: number };
  connections: string[];
}

export interface CampaignData {
  nodes: EmailNode[];
  variables: { name: string; example: string }[];
  analytics?: {
    totalSent: number;
    totalOpened: number;
    totalReplied: number;
    totalBooked: number;
  };
}

const initialCampaignData: CampaignData = {
  nodes: [
    {
      id: 'start',
      type: 'action',
      label: '🚀 Start Campaign',
      position: { x: 100, y: 300 },
      connections: ['email-1'],
    },
    {
      id: 'email-1',
      type: 'email',
      label: 'Day 1: The Hook',
      position: { x: 350, y: 300 },
      connections: ['wait-1'],
      variations: [
        {
          id: 'e1-v1',
          name: 'Direct Problem',
          status: 'active',
          subject: 'losing leads?',
          body: '{{firstName}},\n\nI noticed you\'re scaling the team. Usually that means lead quality drops.\n\nWe fix that by enriching every signup automatically.\n\nWorth a chat?',
          salutation: 'Hi',
          signOff: 'Best,',
          variables: ['firstName'],
          synonymGroups: {}
        },
        {
          id: 'e1-v2',
          name: 'Competitor Callout',
          status: 'active',
          subject: 'vs {{competitorName}}',
          body: '{{firstName}},\n\nSaw you\'re using {{competitorName}}. Most teams switch to us for 3x better data coverage.\n\nOpen to a side-by-side test?',
          salutation: 'Hey',
          signOff: 'Cheers,',
          variables: ['firstName', 'competitorName'],
          synonymGroups: {}
        },
        {
          id: 'e1-v3',
          name: 'Soft Ask',
          status: 'discarded',
          subject: 'quick question',
          body: '{{firstName}},\n\nAre you happy with your current enrichment provider?\n\nJust asking.',
          salutation: 'Hello',
          signOff: 'Thanks,',
          variables: ['firstName'],
          synonymGroups: {}
        },
        {
          id: 'e1-v4',
          name: 'Social Proof',
          status: 'winner',
          subject: 'helped {{competitorName}}',
          body: '{{firstName}},\n\nWe helped {{competitorName}} double their connection rates in 30 days.\n\nWant to see the playbook?',
          salutation: 'Hey',
          signOff: 'Best,',
          variables: ['firstName', 'competitorName'],
          synonymGroups: {}
        }
      ]
    },
    {
      id: 'wait-1',
      type: 'action',
      label: '⏱️ Wait 2 Days',
      position: { x: 600, y: 300 },
      connections: ['email-2'],
    },
    {
      id: 'email-2',
      type: 'email',
      label: 'Day 3: The Value',
      position: { x: 850, y: 300 },
      connections: ['wait-2'],
      variations: [
        {
          id: 'e2-v1',
          name: 'Case Study',
          status: 'active',
          subject: 'results',
          body: '{{firstName}},\n\nCompany X switched to us and saw a 40% lift in conversion.\n\nHere is the link to the study.\n\nThoughts?',
          salutation: 'Hi',
          signOff: 'Best,',
          variables: ['firstName'],
          synonymGroups: {}
        },
        {
          id: 'e2-v2',
          name: 'Short Value',
          status: 'active',
          subject: '40% lift',
          body: '{{firstName}},\n\nJust saw a 40% lift for a similar team.\n\nCurious?',
          salutation: 'Hey',
          signOff: 'Best,',
          variables: ['firstName'],
          synonymGroups: {}
        }
      ]
    },
    {
      id: 'wait-2',
      type: 'action',
      label: '⏱️ Wait 4 Days',
      position: { x: 1100, y: 300 },
      connections: ['email-3'],
    },
    {
      id: 'email-3',
      type: 'email',
      label: 'Day 7: The Bump',
      position: { x: 1350, y: 300 },
      connections: ['wait-3'],
      variations: [
        {
          id: 'e3-v1',
          name: 'Quick Bump',
          status: 'active',
          subject: 'thoughts?',
          body: '{{firstName}},\n\nJust floating this to the top of your inbox.\n\nDid you get a chance to read the case study?',
          salutation: 'Hey',
          signOff: 'Best,',
          variables: ['firstName'],
          synonymGroups: {}
        }
      ]
    },
    {
      id: 'wait-3',
      type: 'action',
      label: '⏱️ Wait 7 Days',
      position: { x: 1600, y: 300 },
      connections: ['email-4'],
    },
    {
      id: 'email-4',
      type: 'email',
      label: 'Day 14: Value Add',
      position: { x: 1850, y: 300 },
      connections: ['wait-4'],
      variations: [
        {
          id: 'e4-v1',
          name: 'Article Share',
          status: 'active',
          subject: 'relevant article',
          body: '{{firstName}},\n\nFound this article about GTM strategies for 2025. Thought of you since you\'re leading growth at {{companyName}}.\n\nEnjoy!',
          salutation: 'Hi',
          signOff: 'Best,',
          variables: ['firstName', 'companyName'],
          synonymGroups: {}
        }
      ]
    },
    {
      id: 'wait-4',
      type: 'action',
      label: '⏱️ Wait 15 Days',
      position: { x: 2100, y: 300 },
      connections: ['email-5'],
    },
    {
      id: 'email-5',
      type: 'email',
      label: 'Day 30: Breakup',
      position: { x: 2350, y: 300 },
      connections: ['end'],
      variations: [
        {
          id: 'e5-v1',
          name: 'Breakup',
          status: 'active',
          subject: 'last try',
          body: '{{firstName}},\n\nI assume this isn\'t a priority right now. I\'ll stop reaching out.\n\nFeel free to ping me if things change.\n\nBest,',
          salutation: 'Hi',
          signOff: 'Best,',
          variables: ['firstName'],
          synonymGroups: {}
        }
      ]
    },
    {
      id: 'end',
      type: 'action',
      label: '🏁 End Sequence',
      position: { x: 2600, y: 300 },
      connections: [],
    }
  ],
  variables: [
    { name: 'firstName', example: 'Alex' },
    { name: 'lastName', example: 'Rivera' },
    { name: 'companyName', example: 'TechFlow' },
    { name: 'competitorName', example: 'OldSchoolData' },
    { name: 'website', example: 'www.techflow.io' },
    { name: 'title', example: 'VP of Growth' },
  ]
};

type PanelType = 'none' | 'editor' | 'variables' | 'analytics' | 'export';

export default function App() {
  const [campaignData, setCampaignData] = useState<CampaignData>(initialCampaignData);
  const [selectedNode, setSelectedNode] = useState<EmailNode | null>(null);
  const [activePanel, setActivePanel] = useState<PanelType>('none');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleNodeClick = (node: EmailNode) => {
    setSelectedNode(node);
    if (node.type === 'email') {
      setActivePanel('editor');
    } else {
      // For non-email nodes, maybe we want to just show properties or nothing?
      // Staying on current panel or closing editor if it was open
      if (activePanel === 'editor') setActivePanel('none');
    }
  };

  const handleUpdateNode = (nodeId: string, updatedNode: Partial<EmailNode>) => {
    setCampaignData((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        node.id === nodeId ? { ...node, ...updatedNode } : node
      ),
    }));

    if (selectedNode?.id === nodeId) {
      setSelectedNode((prev) => (prev ? { ...prev, ...updatedNode } : null));
    }
  };

  const handleUpdateVariables = (variables: { name: string; example: string }[]) => {
    setCampaignData((prev) => ({ ...prev, variables }));
  };

  const handleNodeMove = (nodeId: string, position: { x: number; y: number }) => {
    setCampaignData((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        node.id === nodeId ? { ...node, position } : node
      ),
    }));
  };

  const handleNodesMove = (nodeUpdates: Record<string, { x: number; y: number }>) => {
    setCampaignData((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        nodeUpdates[node.id] ? { ...node, position: nodeUpdates[node.id] } : node
      ),
    }));
  };

  // Handle adding new nodes from sidebar (Tools, etc)
  const handleAddNode = (type: EmailNode['type'], label: string) => {
    const newNode: EmailNode = {
      id: `${type}-${Date.now()}`,
      type,
      label,
      position: { x: 200 + Math.random() * 100, y: 200 + Math.random() * 100 }, // Random offset near top-left
      connections: [],
      variations: type === 'email' ? [{
          id: `v-${Date.now()}`,
          name: 'Variation 1',
          subject: '',
          body: '',
          salutation: 'Hi',
          signOff: 'Best,',
          variables: [],
          synonymGroups: {},
      }] : undefined
    };

    setCampaignData(prev => ({
      ...prev,
      nodes: [...prev.nodes, newNode]
    }));
    
    // Auto-select the new node
    setSelectedNode(newNode);
    if (type === 'email') setActivePanel('editor');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-200 font-sans relative flex">
      
      {/* Floating Header / Toolbar (HUD) */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-2 p-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl">
        <div className="flex items-center gap-3 px-3 border-r border-slate-800 mr-2">
          <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M14 6v8a4 4 0 0 1-8 0" stroke="#e2e8f0" strokeWidth="2.5" />
              <path d="M12 6h4" stroke="#f97316" strokeWidth="2.5" />
              <path d="M13 4c0-1.5 1-2 1-3" stroke="#64748b" strokeWidth="1.5" />
            </svg>
          </div>
          <div>
            <h1 className="font-bold text-sm text-slate-100 leading-none">Keeping Up with the Joneses</h1>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">Builder v1.0</span>
          </div>
        </div>

        <Button 
          variant={isSidebarOpen ? "secondary" : "ghost"} 
          size="icon"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="rounded-lg"
        >
          {isSidebarOpen ? <PanelLeftClose className="size-4" /> : <PanelLeft className="size-4" />}
        </Button>

        <div className="h-6 w-px bg-slate-800 mx-1" />

        <Button 
          variant={activePanel === 'variables' ? "secondary" : "ghost"} 
          size="sm"
          onClick={() => setActivePanel(activePanel === 'variables' ? 'none' : 'variables')}
          className="gap-2 text-xs"
        >
          <Variable className="size-4" />
          Variables
        </Button>

        <Button 
          variant={activePanel === 'analytics' ? "secondary" : "ghost"} 
          size="sm"
          onClick={() => setActivePanel(activePanel === 'analytics' ? 'none' : 'analytics')}
          className="gap-2 text-xs"
        >
          <BarChart3 className="size-4" />
          Analytics
        </Button>

        <Button 
          variant={activePanel === 'export' ? "secondary" : "ghost"} 
          size="sm"
          onClick={() => setActivePanel(activePanel === 'export' ? 'none' : 'export')}
          className="gap-2 text-xs"
        >
          <Download className="size-4" />
          Export
        </Button>
      </div>

      {/* Main Canvas Area (Full Screen Background) */}
      <div className="absolute inset-0 z-0">
        <CampaignCanvas
          campaignData={campaignData}
          onNodeClick={handleNodeClick}
          selectedNodeId={selectedNode?.id}
          onNodeMove={handleNodeMove}
          onNodesMove={handleNodesMove}
        />
      </div>

      {/* Floating Left Sidebar (Asset Browser) */}
      <div className={cn(
        "absolute top-20 bottom-4 left-4 z-40 w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl transition-transform duration-300 ease-in-out flex flex-col overflow-hidden",
        !isSidebarOpen && "-translate-x-[400px]"
      )}>
        <Sidebar
          campaignData={campaignData}
          onNodeClick={handleNodeClick}
          selectedNode={selectedNode}
          onAddNode={handleAddNode}
        />
      </div>

      {/* Floating Right Panel (Inspector/Context) */}
      {activePanel !== 'none' && (
        <div className="absolute top-4 bottom-4 right-4 z-40 w-[500px] bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right-10 duration-200">
          <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50 px-[109px] py-[23px] mx-[-95px] my-[31px] bg-[rgba(39,40,41,0.5)]">
            <h2 className="font-medium text-slate-100 flex items-center gap-2">
              {activePanel === 'editor' && <><Mail className="size-4 text-blue-400"/> Email Editor</>}
              {activePanel === 'variables' && <><Variable className="size-4 text-purple-400"/> Variables Manager</>}
              {activePanel === 'analytics' && <><BarChart3 className="size-4 text-green-400"/> Campaign Analytics</>}
              {activePanel === 'export' && <><Download className="size-4 text-amber-400"/> Export Configuration</>}
            </h2>
            <Button variant="ghost" size="icon" onClick={() => setActivePanel('none')} className="h-8 w-8 rounded-full hover:bg-slate-800">
              <PanelLeftClose className="size-4 rotate-180" />
            </Button>
          </div>
          
          <div className="flex-1 overflow-hidden relative">
            {activePanel === 'editor' && selectedNode && (
              <EmailEditor
                key={selectedNode.id}
                node={selectedNode}
                variables={campaignData.variables}
                onUpdate={(updatedNode) => handleUpdateNode(selectedNode.id, updatedNode)}
              />
            )}
            {activePanel === 'variables' && (
              <VariableManager
                variables={campaignData.variables}
                onUpdate={handleUpdateVariables}
              />
            )}
            {activePanel === 'analytics' && (
              <Analytics
                campaignData={campaignData}
              />
            )}
            {activePanel === 'export' && (
              <ExportDialog
                campaignData={campaignData}
              />
            )}
          </div>
        </div>
      )}

    </div>
  );
}