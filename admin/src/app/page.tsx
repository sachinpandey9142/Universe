import React from 'react';
import { BarChart, Users, Activity, Flag, TrendingUp, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CampusHub HQ</h1>
          <p className="text-gray-500 mt-1">Real-time ecosystem analytics & moderation.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 hover:bg-gray-50 transition-colors">
            Export Report
          </button>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">
            Global Broadcast
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={<Users className="text-blue-500" />} title="Active Students" value="45.2k" trend="+12% this week" />
        <StatCard icon={<Activity className="text-green-500" />} title="Daily Sessions" value="128k" trend="+8% this week" />
        <StatCard icon={<TrendingUp className="text-purple-500" />} title="Marketplace Volume" value="₹1.2M" trend="+24% this week" />
        <StatCard icon={<AlertTriangle className="text-red-500" />} title="Pending Reports" value="142" trend="Needs attention" critical />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Growth by Campus</h2>
          <div className="h-[300px] flex items-end gap-2 pb-6 border-b border-gray-100">
            {/* Mock Chart */}
            {[40, 70, 45, 90, 65, 80, 55, 30].map((h, i) => (
              <div key={i} className="flex-1 bg-indigo-100 rounded-t-md hover:bg-indigo-200 transition-colors group relative" style={{ height: `${h}%` }}>
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-gray-800 text-white text-xs py-1 px-2 rounded">
                  {h * 100}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-sm text-gray-500">
            <span>LPU</span>
            <span>VIT</span>
            <span>SRM</span>
            <span>DU</span>
            <span>MIT</span>
            <span>BITS</span>
            <span>IIT-D</span>
            <span>NIT-T</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Moderation Queue</h2>
          <div className="space-y-4">
            <ModerationItem title="Fake PG Listing" user="User991" severity="high" />
            <ModerationItem title="Spam Event" user="PromoBot" severity="high" />
            <ModerationItem title="Inappropriate Story" user="AnonXY" severity="medium" />
            <ModerationItem title="Disputed Sale" user="MarketKing" severity="low" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, trend, critical = false }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-4 mb-4">
        <div className={`p-3 rounded-lg ${critical ? 'bg-red-50' : 'bg-gray-50'}`}>
          {icon}
        </div>
        <h3 className="text-gray-500 font-medium">{title}</h3>
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className={`text-sm ${critical ? 'text-red-500 font-medium' : 'text-gray-500'}`}>{trend}</div>
    </div>
  );
}

function ModerationItem({ title, user, severity }: any) {
  const colors = {
    high: 'text-red-600 bg-red-50 border-red-100',
    medium: 'text-orange-600 bg-orange-50 border-orange-100',
    low: 'text-gray-600 bg-gray-50 border-gray-100',
  };
  
  return (
    <div className="p-3 border border-gray-100 rounded-lg hover:shadow-sm cursor-pointer transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-gray-900">{title}</h4>
        <span className={`text-xs px-2 py-1 rounded-full border ${(colors as any)[severity]}`}>
          {severity}
        </span>
      </div>
      <p className="text-sm text-gray-500">Reported by multiple users against <span className="font-medium">{user}</span></p>
    </div>
  );
}
