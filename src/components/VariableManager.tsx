import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Plus, X, Variable, FileSpreadsheet, ChevronDown, ChevronRight } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

interface VariableManagerProps {
  variables: { name: string; example: string }[];
  onUpdate: (variables: { name: string; example: string }[]) => void;
}

export function VariableManager({ variables, onUpdate }: VariableManagerProps) {
  const [newVarName, setNewVarName] = useState('');
  const [newVarExample, setNewVarExample] = useState('');
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const handleAddVariable = () => {
    if (!newVarName.trim()) return;
    onUpdate([...variables, { name: newVarName.trim(), example: newVarExample.trim() }]);
    setNewVarName('');
    setNewVarExample('');
  };

  const handleDeleteVariable = (index: number) => {
    onUpdate(variables.filter((_, i) => i !== index));
  };

  const toggleItem = (index: number) => {
    const newOpen = new Set(openItems);
    if (newOpen.has(index)) {
      newOpen.delete(index);
    } else {
      newOpen.add(index);
    }
    setOpenItems(newOpen);
  };

  return (
    <div className="h-full flex flex-col text-slate-200">
      <div className="p-6 border-b border-slate-800 bg-slate-900">
        <h2 className="flex items-center gap-2 mb-2 font-semibold">
          <Variable className="size-5 text-purple-500" />
          Variable Mapping
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Map your CSV columns to campaign variables. The variable name must match your CSV column header exactly.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {/* Add New Section */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                <Plus className="size-3" /> Add New Mapping
            </h3>
            <div className="space-y-3">
                <div>
                  <Label className="text-xs text-slate-500">CSV Column Header</Label>
                  <div className="relative">
                    <FileSpreadsheet className="absolute left-3 top-2.5 size-4 text-slate-600" />
                    <Input
                        value={newVarName}
                        onChange={(e) => setNewVarName(e.target.value)}
                        placeholder="e.g. First Name"
                        className="mt-1 pl-9 bg-slate-950 border-slate-800 font-mono text-sm"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-slate-500">Preview Data</Label>
                  <Input
                    value={newVarExample}
                    onChange={(e) => setNewVarExample(e.target.value)}
                    placeholder="e.g. John"
                    className="mt-1 bg-slate-950 border-slate-800"
                  />
                </div>
                <Button onClick={handleAddVariable} className="w-full bg-purple-600 hover:bg-purple-700 text-xs h-8">
                    Map Column
                </Button>
            </div>
        </div>

        {/* List Section */}
        <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
                Active Mappings ({variables.length})
            </h3>
            
            {variables.map((variable, index) => {
                const isOpen = openItems.has(index);
                return (
                    <div key={index} className="rounded-lg bg-slate-900 border border-slate-800 overflow-hidden transition-all">
                        <div 
                            className="flex items-center gap-3 p-3 cursor-pointer hover:bg-slate-800/50"
                            onClick={() => toggleItem(index)}
                        >
                            <div className="h-8 w-8 rounded bg-slate-800 flex items-center justify-center text-slate-500">
                                <FileSpreadsheet className="size-4" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-sm text-purple-300">{variable.name}</span>
                                    <span className="text-xs text-slate-600">→</span>
                                    <span className="font-mono text-xs text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded">
                                        {`{{${variable.name}}}`}
                                    </span>
                                </div>
                            </div>

                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={(e) => { e.stopPropagation(); handleDeleteVariable(index); }}
                                className="h-8 w-8 text-slate-600 hover:text-red-400"
                            >
                                <X className="size-4" />
                            </Button>
                            
                            <div className="text-slate-600">
                                {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                            </div>
                        </div>

                        <Collapsible open={isOpen}>
                            <CollapsibleContent>
                                <div className="px-4 pb-4 pt-0 bg-slate-900/30 border-t border-slate-800/50">
                                    <div className="mt-3 grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-[10px] uppercase text-slate-500 font-semibold">CSV Header</span>
                                            <div className="mt-1 p-2 bg-slate-950 rounded border border-slate-800 text-xs font-mono text-slate-300">
                                                {variable.name}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase text-slate-500 font-semibold">Example Row 1</span>
                                            <div className="mt-1 p-2 bg-slate-950 rounded border border-slate-800 text-xs text-slate-400 truncate">
                                                {variable.example}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-3 text-[10px] text-slate-500">
                                        This variable will be replaced by the value in the <span className="text-purple-400 font-mono">"{variable.name}"</span> column for each recipient.
                                    </div>
                                </div>
                            </CollapsibleContent>
                        </Collapsible>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
}