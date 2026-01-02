import { useState } from 'react';
import { EmailNode, EmailVariation } from '../App';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Plus, X, Mail, Variable, Sparkles, LayoutGrid, List, 
  CheckCircle2, XCircle, RotateCcw, Trophy, Pencil, Trash2 
} from 'lucide-react';
import { cn } from '../lib/utils';

interface EmailEditorProps {
  node: EmailNode;
  variables: { name: string; example: string }[];
  onUpdate: (updatedNode: Partial<EmailNode>) => void;
}

export function EmailEditor({ node, variables, onUpdate }: EmailEditorProps) {
  const [activeVariationIndex, setActiveVariationIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'edit' | 'grid'>('edit');

  if (node.type !== 'email' || !node.variations || node.variations.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
             <Mail className="size-8 text-slate-600" />
        </div>
        <p className="text-slate-400 font-medium">No email variations</p>
        <Button onClick={() => onUpdate({ variations: [{
            id: `v-${Date.now()}`,
            name: 'New Variation',
            status: 'active',
            subject: '',
            body: '',
            salutation: 'Hey',
            signOff: 'Best,',
            variables: [],
            synonymGroups: {}
        }]})} className="mt-4" variant="outline">Create Variation</Button>
      </div>
    );
  }

  const currentVariation = node.variations[activeVariationIndex];

  if (!currentVariation) {
    return <div className="p-8 text-center text-slate-500">Variation not found</div>;
  }

  const handleUpdateVariation = (field: keyof EmailVariation, value: any) => {
    const updatedVariations = [...node.variations!];
    updatedVariations[activeVariationIndex] = {
      ...updatedVariations[activeVariationIndex],
      [field]: value,
    };
    onUpdate({ variations: updatedVariations });
  };

  const handleSetStatus = (index: number, status: 'active' | 'discarded' | 'winner') => {
    const updatedVariations = [...node.variations!];
    
    if (status === 'winner') {
        // If setting winner, discard all others
        updatedVariations.forEach((v, i) => {
            v.status = i === index ? 'winner' : 'discarded';
        });
    } else {
        updatedVariations[index] = {
            ...updatedVariations[index],
            status: status
        };
        
        // If we just unchecked winner, maybe make it active?
        if (status === 'active') {
             // Check if there are other winners, if not, fine.
        }
    }
    onUpdate({ variations: updatedVariations });
  };

  const handleDeleteVariation = (index: number) => {
    const updatedVariations = [...node.variations!];
    updatedVariations.splice(index, 1);
    
    onUpdate({ variations: updatedVariations });

    if (updatedVariations.length === 0) {
        setActiveVariationIndex(0);
    } else if (activeVariationIndex >= updatedVariations.length) {
        setActiveVariationIndex(updatedVariations.length - 1);
    } else if (index < activeVariationIndex) {
        setActiveVariationIndex(activeVariationIndex - 1);
    }
  };

  const handleAddVariation = () => {
    const newVariation: EmailVariation = {
      id: `${node.id}-v${node.variations!.length + 1}`,
      name: `Variation ${node.variations!.length + 1}`,
      status: 'active',
      subject: '',
      body: '',
      salutation: 'Hey',
      signOff: 'Best,',
      variables: [],
      synonymGroups: {},
    };
    onUpdate({ variations: [...node.variations!, newVariation] });
    setActiveVariationIndex(node.variations!.length);
    setViewMode('edit');
  };

  const handleFinishRefinement = () => {
     // Switch to edit mode of the winner or first active.
     const winnerIndex = node.variations!.findIndex(v => v.status === 'winner');
     if (winnerIndex !== -1) {
         setActiveVariationIndex(winnerIndex);
     }
     setViewMode('edit');
  };

  return (
    <div className="h-full flex flex-col text-slate-200 bg-slate-950">
      {/* Header */}
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
           <div className="h-8 w-8 rounded bg-blue-500/20 flex items-center justify-center shrink-0">
              <Mail className="size-4 text-blue-400" />
           </div>
           <div className="min-w-0">
             <h2 className="font-semibold text-slate-100 truncate">{node.label}</h2>
             <p className="text-xs text-slate-500">
                {node.variations.length} variations • {node.variations.filter(v => v.status === 'winner').length} winner
             </p>
           </div>
        </div>
        
        <div className="flex items-center bg-slate-950 rounded-lg p-1 border border-slate-800">
            <button 
                onClick={() => setViewMode('edit')}
                className={cn(
                    "p-1.5 rounded transition-colors",
                    viewMode === 'edit' ? "bg-slate-800 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
                )}
                title="Edit Mode"
            >
                <Pencil className="size-4" />
            </button>
            <div className="w-px h-4 bg-slate-800 mx-1" />
            <button 
                onClick={() => setViewMode('grid')}
                className={cn(
                    "p-1.5 rounded transition-colors",
                    viewMode === 'grid' ? "bg-slate-800 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
                )}
                title="Refinement Grid"
            >
                <LayoutGrid className="size-4" />
            </button>
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-hidden relative">
        
        {/* EDIT MODE */}
        {viewMode === 'edit' && (
            <div className="absolute inset-0 flex flex-col">
                {/* Variation Tabs */}
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2 overflow-x-auto scrollbar-hide shrink-0">
                    {node.variations.map((v, i) => (
                        <button
                            key={v.id}
                            onClick={() => setActiveVariationIndex(i)}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap border flex items-center gap-2",
                                i === activeVariationIndex
                                    ? "bg-blue-500/10 border-blue-500/50 text-blue-400 shadow-sm"
                                    : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600",
                                v.status === 'discarded' && "opacity-50 decoration-slate-500 line-through",
                                v.status === 'winner' && "border-amber-500/50 bg-amber-500/10 text-amber-400"
                            )}
                        >
                            {v.status === 'winner' && <Trophy className="size-3" />}
                            {v.name || `Var ${i + 1}`}
                        </button>
                    ))}
                    <button 
                        onClick={handleAddVariation}
                        className="px-2 py-1.5 rounded-lg text-xs font-medium bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-slate-200 transition-colors"
                    >
                        <Plus className="size-4" />
                    </button>
                </div>

                {/* Editor Inputs */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                    {currentVariation.status === 'discarded' && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-xs flex items-center gap-2">
                            <XCircle className="size-4" />
                            This variation is marked as discarded.
                            <Button 
                                size="sm" variant="outline" className="h-6 ml-auto border-red-500/30 hover:bg-red-500/20 text-red-400"
                                onClick={() => handleSetStatus(activeVariationIndex, 'active')}
                            >
                                Restore
                            </Button>
                        </div>
                    )}
                    
                    <div className="space-y-4">
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <Label className="text-xs text-slate-500 uppercase tracking-wider">Internal Name</Label>
                                {node.variations && node.variations.length > 1 && (
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-5 text-[10px] text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2" 
                                        onClick={() => handleDeleteVariation(activeVariationIndex)}
                                    >
                                        <Trash2 className="size-3 mr-1" /> Delete Variation
                                    </Button>
                                )}
                            </div>
                            <Input
                                value={currentVariation.name}
                                onChange={(e) => handleUpdateVariation('name', e.target.value)}
                                className="bg-slate-950 border-slate-800 focus-visible:ring-blue-500"
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs text-slate-500 uppercase tracking-wider">Subject Line</Label>
                                <span className="text-[10px] text-slate-600">{currentVariation.subject.length} chars</span>
                            </div>
                            <Input
                                value={currentVariation.subject}
                                onChange={(e) => handleUpdateVariation('subject', e.target.value)}
                                className="bg-slate-950 border-slate-800 text-lg font-medium focus-visible:ring-blue-500 h-12"
                                placeholder="Enter subject line..."
                            />
                        </div>

                        <div className="space-y-3">
                            <Label className="text-xs text-slate-500 uppercase tracking-wider">Email Body</Label>
                            <div className="relative">
                                <Textarea
                                    value={currentVariation.body}
                                    onChange={(e) => handleUpdateVariation('body', e.target.value)}
                                    className="bg-slate-950 border-slate-800 font-mono text-sm min-h-[300px] resize-none p-4 focus-visible:ring-blue-500"
                                    placeholder="Hi {{firstName}}..."
                                />
                                <div className="absolute bottom-4 right-4 flex gap-2 z-10">
                                    <Button size="sm" variant="ghost" className="bg-slate-800 hover:bg-slate-700 text-slate-300 h-7 text-xs">
                                        <Variable className="size-3 mr-1" /> Variables
                                    </Button>
                                    <Button size="sm" variant="ghost" className="bg-slate-800 hover:bg-slate-700 text-slate-300 h-7 text-xs">
                                        <Sparkles className="size-3 mr-1" /> AI Assist
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* GRID / REFINEMENT MODE */}
        {viewMode === 'grid' && (
            <div className="absolute inset-0 overflow-y-auto p-4 custom-scrollbar">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-200">Refinement & Selection</h3>
                        <p className="text-xs text-slate-500">Compare frames, eliminate weak options, and pick a winner.</p>
                    </div>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={handleFinishRefinement}>
                        Finish Selection
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {node.variations.map((v, i) => (
                        <div 
                            key={v.id}
                            className={cn(
                                "group relative rounded-xl border p-4 transition-all",
                                v.status === 'winner' 
                                    ? "bg-amber-500/5 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                                    : v.status === 'discarded'
                                        ? "bg-slate-900/30 border-slate-800 opacity-60 grayscale"
                                        : "bg-slate-900 border-slate-800 hover:border-slate-700"
                            )}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className={cn(
                                        "text-[10px] border-0",
                                        v.status === 'winner' ? "bg-amber-500/20 text-amber-400" 
                                        : v.status === 'discarded' ? "bg-red-500/20 text-red-400"
                                        : "bg-slate-800 text-slate-400"
                                    )}>
                                        {v.status === 'winner' ? 'WINNER' : v.status === 'discarded' ? 'DISCARDED' : 'DRAFT'}
                                    </Badge>
                                    <span className="text-xs font-medium text-slate-300">{v.name}</span>
                                </div>
                                
                                <div className="flex items-center gap-1">
                                    {node.variations.length > 1 && (
                                        <Button
                                            size="icon" variant="ghost" className="h-7 w-7 text-slate-600 hover:text-red-400 hover:bg-red-950/30"
                                            onClick={() => handleDeleteVariation(i)}
                                            title="Delete Permanently"
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    )}

                                    {v.status !== 'discarded' && (
                                        <Button
                                            size="icon" variant="ghost" className="h-7 w-7 text-slate-500 hover:text-blue-400"
                                            onClick={() => { setActiveVariationIndex(i); setViewMode('edit'); }}
                                            title="Edit"
                                        >
                                            <Pencil className="size-3.5" />
                                        </Button>
                                    )}
                                    
                                    {v.status === 'discarded' ? (
                                        <Button
                                            size="sm" variant="ghost" className="h-7 px-2 text-slate-400 hover:text-slate-200 bg-slate-800"
                                            onClick={() => handleSetStatus(i, 'active')}
                                        >
                                            <RotateCcw className="size-3 mr-1" /> Restore
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                size="icon" variant="ghost" className="h-7 w-7 text-slate-500 hover:text-red-400"
                                                onClick={() => handleSetStatus(i, 'discarded')}
                                                title="Discard"
                                            >
                                                <XCircle className="size-4" />
                                            </Button>
                                            <Button
                                                size="sm" 
                                                className={cn(
                                                    "h-7 text-xs gap-1 ml-1",
                                                    v.status === 'winner' 
                                                        ? "bg-amber-500 hover:bg-amber-600 text-black font-bold" 
                                                        : "bg-slate-800 hover:bg-green-600/20 hover:text-green-400 text-slate-400"
                                                )}
                                                onClick={() => handleSetStatus(i, 'winner')}
                                            >
                                                {v.status === 'winner' ? <><Trophy className="size-3" /> Winner</> : <><CheckCircle2 className="size-3" /> Select</>}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="text-sm font-medium text-slate-200">
                                    {v.subject || <span className="text-slate-600 italic">No subject line</span>}
                                </div>
                                <div className="text-xs text-slate-500 font-mono line-clamp-3 bg-slate-950 p-2 rounded border border-slate-800/50">
                                    {v.body || "No body content..."}
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    <Button 
                        variant="outline" 
                        className="h-20 border-dashed border-slate-800 text-slate-500 hover:bg-slate-900 hover:text-slate-300 hover:border-slate-700"
                        onClick={handleAddVariation}
                    >
                        <Plus className="size-5 mr-2" /> Add New Variation
                    </Button>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}