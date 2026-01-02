import { useState } from 'react';
import { EmailNode, CampaignData } from '../App';
import { Mail, Diamond, Circle, Layers, Search, MoreHorizontal, Database, Wrench, Webhook, ShieldCheck, RefreshCw, Send } from 'lucide-react';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { DataSourcesDialog } from './DataSourcesDialog';

interface SidebarProps {
  campaignData: CampaignData;
  onNodeClick: (node: EmailNode) => void;
  selectedNode: EmailNode | null;
  onAddNode?: (type: EmailNode['type'], label: string) => void;
}

export function Sidebar({ campaignData, onNodeClick, selectedNode, onAddNode }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDataDialogOpen, setIsDataDialogOpen] = useState(false);
  
  const emailNodes = campaignData.nodes.filter((n) => n.type === 'email');
  const filteredEmailNodes = emailNodes.filter(n => 
    n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.variations?.some(v => v.subject.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="size-4 text-blue-400" />;
      case 'decision':
        return <Diamond className="size-4 text-amber-400" />;
      case 'action':
        return <Circle className="size-4 text-green-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-300">
      {/* Data Sources Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/50 space-y-3">
        <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">Data & Assets</h2>
            <Badge variant="outline" className="bg-slate-950/50 text-slate-500 border-slate-800 text-[10px] py-0 h-5">
                {campaignData.nodes.length} Nodes
            </Badge>
        </div>
        
        <Button 
            variant="outline" 
            className="w-full justify-start gap-2 bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white"
            onClick={() => setIsDataDialogOpen(true)}
        >
            <Database className="size-4 text-blue-500" />
            Manage Data Sources
        </Button>
        
        <div className="relative">
          <Search className="absolute left-2 top-2.5 size-4 text-slate-500" />
          <Input 
            placeholder="Search nodes..." 
            className="pl-8 bg-slate-950 border-slate-800 text-slate-200 placeholder:text-slate-600 focus-visible:ring-slate-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4 custom-scrollbar">
        
        {/* Tool Integration Section */}
        <div className="space-y-1">
            <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 flex items-center gap-2">
              <Wrench className="size-3" />
              <span>INTEGRATIONS & TOOLS</span>
            </div>
            <div className="grid grid-cols-2 gap-2 px-1">
                <button 
                    onClick={() => onAddNode?.('action', 'Clay Enrichment')}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition-all group"
                >
                    <div className="p-2 rounded-lg bg-green-500/10 text-green-500 group-hover:bg-green-500/20">
                        <Webhook className="size-4" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-200">Clay</span>
                </button>

                <button 
                    onClick={() => onAddNode?.('action', 'Email Verify')}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition-all group"
                >
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500 group-hover:bg-blue-500/20">
                        <ShieldCheck className="size-4" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-200">Verify</span>
                </button>

                <button 
                    onClick={() => onAddNode?.('action', 'CRM Sync')}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition-all group"
                >
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 group-hover:bg-indigo-500/20">
                        <RefreshCw className="size-4" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-200">Sync</span>
                </button>

                <button 
                    onClick={() => onAddNode?.('email', 'New Email')}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition-all group"
                >
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 group-hover:bg-amber-500/20">
                        <Send className="size-4" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-200">Email</span>
                </button>
            </div>
        </div>

        {/* Existing Nodes List */}
        <div className="space-y-1">
            <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 flex items-center gap-2">
              <Layers className="size-3" />
              <span>SEQUENCE FLOW</span>
            </div>
            
            {filteredEmailNodes.length === 0 && (
              <div className="text-center py-4 text-slate-600 text-sm italic">
                No nodes found
              </div>
            )}
    
            {filteredEmailNodes.map((node) => (
              <button
                key={node.id}
                onClick={() => onNodeClick(node)}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 group flex items-center gap-3 border ${
                  selectedNode?.id === node.id
                    ? 'bg-blue-600/10 border-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,0.2)]'
                    : 'bg-slate-900 border-transparent hover:bg-slate-800 hover:border-slate-700'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  selectedNode?.id === node.id ? 'bg-blue-500/20' : 'bg-slate-800 group-hover:bg-slate-700'
                }`}>
                  {getNodeIcon(node.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium truncate ${
                    selectedNode?.id === node.id ? 'text-blue-100' : 'text-slate-300'
                  }`}>
                    {node.label}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {node.variations?.length || 0} variations • {node.id}
                  </div>
                </div>
    
                <MoreHorizontal className="size-4 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-slate-800 bg-slate-900/50 text-xs text-slate-500">
        <div className="flex justify-between mb-1">
          <span>Active Connection</span>
          <span className="text-green-500 font-medium flex items-center gap-1">
             <div className="size-1.5 rounded-full bg-green-500" />
             Connected
          </span>
        </div>
        <div className="flex justify-between">
            <span>Last Sync</span>
            <span className="text-slate-400">2m ago</span>
        </div>
      </div>

      <DataSourcesDialog 
        open={isDataDialogOpen} 
        onOpenChange={setIsDataDialogOpen} 
      />
    </div>
  );
}