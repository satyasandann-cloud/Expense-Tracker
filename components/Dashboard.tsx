
import React, { useMemo, useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, 
} from 'recharts';
import { Expense, getSymbol, SUPPORTED_CURRENCIES } from '../types';
import { getExchangeRates } from '../services/geminiService';

interface DashboardProps {
  expenses: Expense[];
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b', '#06b6d4'];

const Dashboard: React.FC<DashboardProps> = ({ expenses }) => {
  const [baseCurrency, setBaseCurrency] = useState('INR');
  const [rates, setRates] = useState<Record<string, number>>({ INR: 1 });
  
  useEffect(() => {
    const uniqueCurrencies = Array.from(new Set(expenses.map(e => e.currency))) as string[];
    const fetchRates = async () => {
      const newRates = await getExchangeRates(baseCurrency, uniqueCurrencies);
      setRates({ [baseCurrency]: 1, ...newRates });
    };
    if (uniqueCurrencies.length > 0) fetchRates();
  }, [expenses.length, baseCurrency]);

  const normalizedExpenses = useMemo(() => {
    return expenses.map(e => ({
      ...e,
      normalizedAmount: e.currency === baseCurrency ? e.amount : e.amount / (rates[e.currency] || 1)
    }));
  }, [expenses, rates, baseCurrency]);

  const categoryData = useMemo(() => {
    const summary = normalizedExpenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.normalizedAmount;
      return acc;
    }, {} as Record<string, number>);
    return Object.keys(summary).map(key => ({ name: key, value: summary[key] }));
  }, [normalizedExpenses]);

  const totalInBase = normalizedExpenses.reduce((sum, e) => sum + e.normalizedAmount, 0);

  const syncStats = useMemo(() => {
    const auto = expenses.filter(e => e.source && e.source !== 'Manual Vault Entry').length;
    const manual = expenses.length - auto;
    return { auto, manual };
  }, [expenses]);

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-3xl font-[1000] text-slate-900 tracking-[-0.08em] uppercase">FINANCIAL HEALTH</h2>
          <div className="flex flex-wrap gap-4 mt-3">
             <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[9px] font-[1000] text-emerald-600 uppercase tracking-widest">{syncStats.auto} Auto-Synced</span>
             </div>
             <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
               <div className="w-2 h-2 rounded-full bg-slate-400"></div>
               <span className="text-[9px] font-[1000] text-slate-500 uppercase tracking-widest">{syncStats.manual} Local Manuals</span>
             </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Viewing:</span>
           <span className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100">
             {expenses.length} Records In Scope
           </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[45px] border border-slate-100 relative overflow-hidden group shadow-sm hover:shadow-xl hover:shadow-slate-100 transition-all duration-500">
          <div className="absolute top-10 right-10">
            <select 
              value={baseCurrency} 
              onChange={(e) => setBaseCurrency(e.target.value)} 
              className="bg-blue-50/50 border border-blue-100 rounded-xl px-4 py-2 text-[11px] font-black text-blue-700 outline-none hover:bg-blue-100 transition-colors cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
            </select>
          </div>
          <h3 className="text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] mb-3">Total Expenditure</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-[1000] text-slate-900 tracking-[-0.06em] transition-all duration-500 group-hover:scale-[1.02] origin-left">
              {getSymbol(baseCurrency)}{new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 }).format(totalInBase)}
            </span>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-6">
             <div className="bg-emerald-50/30 p-6 rounded-[32px] border border-emerald-100/50 hover:bg-emerald-50 transition-colors">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Category Average</p>
                <p className="text-xl font-[1000] text-slate-900">{getSymbol(baseCurrency)}{(totalInBase / (categoryData.length || 1)).toFixed(2)}</p>
             </div>
             <div className="bg-indigo-50/30 p-6 rounded-[32px] border border-indigo-100/50 hover:bg-indigo-50 transition-colors">
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Max Single Spend</p>
                <p className="text-xl font-[1000] text-slate-900">{getSymbol(baseCurrency)}{Math.max(0, ...normalizedExpenses.map(e => e.normalizedAmount)).toFixed(2)}</p>
             </div>
          </div>
        </div>

        <div className="bg-slate-900 p-10 rounded-[45px] shadow-2xl text-white relative overflow-hidden">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
             </div>
             <h3 className="text-[12px] font-[1000] uppercase tracking-[0.3em] text-blue-400">Vault Health</h3>
          </div>
          
          <div className="space-y-6">
            <div className="p-6 bg-slate-800/50 rounded-[32px] border border-slate-700">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Security Status</p>
               <div className="flex items-center gap-3">
                 <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                 <span className="text-sm font-[1000] uppercase tracking-tighter">Fully Protected</span>
               </div>
            </div>
            <div className="p-6 bg-slate-800/50 rounded-[32px] border border-slate-700">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Encryption Level</p>
               <span className="text-sm font-[1000] uppercase tracking-tighter">AES-GCM 256 BIT</span>
            </div>
            <p className="text-[10px] text-slate-500 text-center font-bold px-6 leading-relaxed uppercase tracking-widest">
              Military Grade Zero-Knowledge Protocol
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-12 rounded-[50px] border border-slate-100 h-[450px] shadow-sm hover:shadow-lg transition-all duration-500">
        <h3 className="text-slate-900 font-[1000] text-xl mb-10 tracking-tight flex items-center justify-between uppercase">
          Sector Distribution
          <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-3 py-1 rounded-lg uppercase tracking-widest border border-slate-100">Live Period Mix</span>
        </h3>
        <ResponsiveContainer width="100%" height="80%">
          <PieChart>
            <Pie data={categoryData} cx="50%" cy="50%" innerRadius={90} outerRadius={125} paddingAngle={8} dataKey="value" stroke="none">
              {categoryData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity cursor-pointer" />)}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '16px' }} 
              formatter={(v) => [getSymbol(baseCurrency) + Number(v).toFixed(2), 'Expense Magnitude']}
            />
            <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.15em' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
