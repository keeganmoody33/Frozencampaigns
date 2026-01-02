import { CampaignData } from '../App';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BarChart3, TrendingUp, Mail, MousePointerClick, MessageSquare, Calendar } from 'lucide-react';
import { Progress } from './ui/progress';

interface AnalyticsProps {
  campaignData: CampaignData;
}

export function Analytics({ campaignData }: AnalyticsProps) {
  // Mock data logic from previous file...
  const emailNodes = campaignData.nodes.filter((n) => n.type === 'email');
  const totals = { sent: 12500, opened: 8450, replied: 1200, booked: 180 }; // Mock totals for visual
  
  const StatCard = ({ icon: Icon, title, value, subtitle, color }: any) => (
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">{title}</span>
            <Icon className={`size-4 ${color}`} />
        </div>
        <div className="text-2xl font-bold text-slate-100">{value}</div>
        <div className="text-xs text-slate-600 mt-1">{subtitle}</div>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto p-6 text-slate-200 custom-scrollbar">
       <div className="grid grid-cols-2 gap-4 mb-6">
          <StatCard icon={Mail} title="Sent" value="12.5k" subtitle="100% Delivered" color="text-blue-500" />
          <StatCard icon={MousePointerClick} title="Open Rate" value="68%" subtitle="8.4k Opened" color="text-green-500" />
          <StatCard icon={MessageSquare} title="Reply Rate" value="9.6%" subtitle="1.2k Replies" color="text-amber-500" />
          <StatCard icon={Calendar} title="Booked" value="1.4%" subtitle="180 Meetings" color="text-purple-500" />
       </div>

       <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Performance by Variant</h3>
          
          {emailNodes.slice(0, 5).map((node) => (
             <div key={node.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-slate-300">{node.label}</span>
                    <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono">{node.id}</span>
                </div>
                
                {node.variations?.map((v, i) => (
                    <div key={v.id} className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-500">
                            <span>{v.name}</span>
                            <span>{Math.floor(Math.random() * 15) + 5}% Reply</span>
                        </div>
                        <Progress value={Math.floor(Math.random() * 60) + 20} className="h-1.5 bg-slate-800" indicatorClassName={i===0 ? "bg-blue-500" : "bg-slate-600"} />
                    </div>
                ))}
             </div>
          ))}
       </div>
    </div>
  );
}