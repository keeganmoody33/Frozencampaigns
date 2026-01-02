import { useState } from 'react';
import { CampaignData } from '../App';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, FileJson, FileSpreadsheet, Mail, Copy, Check } from 'lucide-react';

interface ExportDialogProps {
  campaignData: CampaignData;
}

export function ExportDialog({ campaignData }: ExportDialogProps) {
  const [copied, setCopied] = useState(false);

  const exportAsJSON = () => {
    const dataStr = JSON.stringify(campaignData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'campaign-data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const exportAsCSV = () => {
    const emailNodes = campaignData.nodes.filter((n) => n.type === 'email');
    
    // CSV headers
    let csv = 'Email Node,Variation Name,Subject Line,Body,Salutation,Sign Off,Variables Used,Synonym Groups\n';

    emailNodes.forEach((node) => {
      node.variations?.forEach((variation) => {
        const variablesUsed = Array.from(variation.body.matchAll(/{{(\w+)}}/g))
          .map((m) => m[1])
          .join('; ');
        const synonymGroups = Object.entries(variation.synonymGroups)
          .map(([key, syns]) => `${key}: ${syns.join('/')}`)
          .join('; ');

        const row = [
          node.label,
          variation.name,
          variation.subject,
          variation.body.replace(/\n/g, ' ').replace(/"/g, '""'),
          variation.salutation,
          variation.signOff,
          variablesUsed,
          synonymGroups,
        ];

        csv += row.map((field) => `"${field}"`).join(',') + '\n';
      });
    });

    const dataUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const exportFileDefaultName = 'campaign-emails.csv';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const exportEmailTemplates = () => {
    const emailNodes = campaignData.nodes.filter((n) => n.type === 'email');
    let templates = '';

    emailNodes.forEach((node) => {
      templates += `\n${'='.repeat(60)}\n`;
      templates += `${node.label}\n`;
      templates += `${'='.repeat(60)}\n\n`;

      node.variations?.forEach((variation, index) => {
        templates += `--- Variation ${index + 1}: ${variation.name} ---\n\n`;
        templates += `Subject: ${variation.subject}\n\n`;
        templates += `${variation.salutation ? variation.salutation + '\n\n' : ''}`;
        templates += `${variation.body}\n\n`;
        templates += `${variation.signOff ? variation.signOff + '\n' : ''}`;
        
        if (Object.keys(variation.synonymGroups).length > 0) {
          templates += `\nSynonym Variations:\n`;
          Object.entries(variation.synonymGroups).forEach(([key, syns]) => {
            templates += `  ${key}: ${syns.join(' / ')}\n`;
          });
        }
        templates += '\n\n';
      });
    });

    const dataUri = 'data:text/plain;charset=utf-8,' + encodeURIComponent(templates);
    const exportFileDefaultName = 'email-templates.txt';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateSequenceMarkdown = () => {
    const emailNodes = campaignData.nodes.filter((n) => n.type === 'email');
    let markdown = '# Email Campaign Sequence\n\n';

    emailNodes.forEach((node) => {
      markdown += `## ${node.label}\n\n`;
      
      node.variations?.forEach((variation, index) => {
        markdown += `### ${variation.name}\n\n`;
        markdown += `**Subject:** ${variation.subject}\n\n`;
        markdown += '**Body:**\n\n';
        markdown += '```\n';
        if (variation.salutation) markdown += `${variation.salutation}\n\n`;
        markdown += `${variation.body}\n\n`;
        if (variation.signOff) markdown += `${variation.signOff}\n`;
        markdown += '```\n\n';

        if (Object.keys(variation.synonymGroups).length > 0) {
          markdown += '**Synonym Variations:**\n\n';
          Object.entries(variation.synonymGroups).forEach(([key, syns]) => {
            markdown += `- **${key}:** ${syns.join(', ')}\n`;
          });
          markdown += '\n';
        }

        markdown += '---\n\n';
      });
    });

    return markdown;
  };

  const emailCount = campaignData.nodes.filter((n) => n.type === 'email').length;
  const variationCount = campaignData.nodes
    .filter((n) => n.type === 'email')
    .reduce((acc, node) => acc + (node.variations?.length || 0), 0);

  return (
    <div className="h-full flex flex-col bg-slate-50/50">
      <div className="p-6 border-b bg-white shrink-0">
        <h2 className="flex items-center gap-2 mb-1 text-lg font-semibold">
          <Download className="size-5 text-blue-600" />
          Export Campaign
        </h2>
        <p className="text-sm text-slate-500">
          Download your campaign assets or copy directly
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Quick Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm text-center">
            <p className="text-2xl font-bold text-blue-600">{emailCount}</p>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">Emails</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm text-center">
            <p className="text-2xl font-bold text-green-600">{variationCount}</p>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">Variations</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm text-center">
            <p className="text-2xl font-bold text-purple-600">{campaignData.variables.length}</p>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">Variables</p>
          </div>
        </div>

        {/* Primary Export Options */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-slate-900">Download Data</h3>
          <div className="grid gap-3">
            <Button onClick={exportAsJSON} variant="outline" className="h-auto py-3 px-4 justify-between group hover:border-blue-500 hover:bg-blue-50 transition-all">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-md group-hover:bg-blue-200 transition-colors">
                  <FileJson className="size-5" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-slate-900">Complete JSON</p>
                  <p className="text-xs text-slate-500">Full backup of structure & content</p>
                </div>
              </div>
              <Download className="size-4 text-slate-400 group-hover:text-blue-600" />
            </Button>

            <Button onClick={exportAsCSV} variant="outline" className="h-auto py-3 px-4 justify-between group hover:border-green-500 hover:bg-green-50 transition-all">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 text-green-600 rounded-md group-hover:bg-green-200 transition-colors">
                  <FileSpreadsheet className="size-5" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-slate-900">Campaign CSV</p>
                  <p className="text-xs text-slate-500">Formatted for sales tools</p>
                </div>
              </div>
              <Download className="size-4 text-slate-400 group-hover:text-green-600" />
            </Button>

            <Button onClick={exportEmailTemplates} variant="outline" className="h-auto py-3 px-4 justify-between group hover:border-slate-500 hover:bg-slate-100 transition-all">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-md group-hover:bg-slate-200 transition-colors">
                  <Mail className="size-5" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-slate-900">Text Templates</p>
                  <p className="text-xs text-slate-500">Readable format for reviews</p>
                </div>
              </div>
              <Download className="size-4 text-slate-400 group-hover:text-slate-600" />
            </Button>
          </div>
        </div>

        {/* Markdown Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-900">Quick Copy</h3>
            <Button
              onClick={() => copyToClipboard(generateSequenceMarkdown())}
              variant="ghost"
              size="sm"
              className="h-8 text-xs gap-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? 'Copied!' : 'Copy Markdown'}
            </Button>
          </div>
          <div className="bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
            <div className="p-2 bg-slate-800/50 border-b border-slate-800 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="size-2.5 rounded-full bg-red-500/20" />
                <div className="size-2.5 rounded-full bg-amber-500/20" />
                <div className="size-2.5 rounded-full bg-green-500/20" />
              </div>
              <div className="text-[10px] text-slate-500 font-mono">preview.md</div>
            </div>
            <pre className="p-4 overflow-auto max-h-60 font-mono text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">
              {generateSequenceMarkdown()}
            </pre>
          </div>
        </div>

        {/* Integration Templates */}
        <div className="space-y-3 pb-6">
          <h3 className="text-sm font-medium text-slate-900">Platform Formats</h3>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" className="h-16 flex-col gap-1 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 transition-all">
              <div className="text-lg font-bold text-slate-300">SL</div>
              <span className="text-[10px] font-medium">Salesloft</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-1 hover:bg-slate-50 hover:border-purple-300 hover:text-purple-600 transition-all">
              <div className="text-lg font-bold text-slate-300">OR</div>
              <span className="text-[10px] font-medium">Outreach</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-1 hover:bg-slate-50 hover:border-amber-300 hover:text-amber-600 transition-all">
              <div className="text-lg font-bold text-slate-300">AP</div>
              <span className="text-[10px] font-medium">Apollo</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
