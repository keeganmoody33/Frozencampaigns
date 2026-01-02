import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Upload, Link, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';

interface DataSourcesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DataSourcesDialog({ open, onOpenChange }: DataSourcesDialogProps) {
  const [clayUrl, setClayUrl] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleConnectClay = () => {
    // Mock connection
    if (clayUrl) {
      setIsConnected(true);
    }
  };

  const handleFileUpload = () => {
    setIsUploading(true);
    // Mock upload
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsUploading(false);
      }
    }, 200);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-slate-950 border-slate-800 text-slate-200">
        <DialogHeader>
          <DialogTitle>Data Sources</DialogTitle>
          <DialogDescription className="text-slate-400">
            Import leads or connect external data tables to power your campaign.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="upload" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-2 bg-slate-900">
            <TabsTrigger value="upload">CSV Upload</TabsTrigger>
            <TabsTrigger value="clay">Clay Integration</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-4 mt-4">
            <div 
                className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:border-slate-600 hover:bg-slate-900/50 transition-colors cursor-pointer"
                onClick={handleFileUpload}
            >
              <div className="p-4 bg-slate-900 rounded-full">
                <Upload className="size-8 text-slate-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-200">
                    {isUploading ? `Uploading... ${uploadProgress}%` : "Click to upload or drag and drop"}
                </p>
                <p className="text-xs text-slate-500 mt-1">CSV, XLS, or CSP files (max 10MB)</p>
              </div>
            </div>
            
            <div className="bg-slate-900 rounded-lg p-4 flex items-center justify-between border border-slate-800">
                <div className="flex items-center gap-3">
                    <FileSpreadsheet className="size-5 text-green-500" />
                    <div>
                        <div className="text-sm font-medium">leads_q1_outbound.csv</div>
                        <div className="text-xs text-slate-500">2.4 MB • 1,240 rows mapped</div>
                    </div>
                </div>
                <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-950/50">Remove</Button>
            </div>
          </TabsContent>

          <TabsContent value="clay" className="space-y-4 mt-4">
            <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <div className="size-2 bg-green-500 rounded-full animate-pulse" />
                        Clay Table Integration
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                        Sync rows directly from your Clay table as they are enriched.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Clay Table URL / Webhook</Label>
                        <div className="flex gap-2">
                            <Input 
                                value={clayUrl} 
                                onChange={(e) => setClayUrl(e.target.value)}
                                placeholder="https://clay.com/workspace/table/..." 
                                className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600"
                            />
                            <Button onClick={handleConnectClay} disabled={isConnected} className={isConnected ? "bg-green-600 hover:bg-green-700" : ""}>
                                {isConnected ? <CheckCircle2 className="size-4" /> : <Link className="size-4" />}
                            </Button>
                        </div>
                    </div>

                    {isConnected && (
                        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 flex items-start gap-3">
                            <CheckCircle2 className="size-5 text-green-500 mt-0.5" />
                            <div>
                                <div className="text-sm font-medium text-green-400">Connected to "SaaS Founders - Dec 2025"</div>
                                <div className="text-xs text-green-500/70 mt-1">
                                    Last synced: Just now • 45 new columns detected
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="flex items-center gap-2 text-xs text-slate-500 p-2">
                <AlertCircle className="size-3" />
                <span>Changes in Clay are automatically reflected in variable mapping.</span>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}