
import React, { useMemo, useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, 
  XAxis, YAxis, CartesianGrid, LineChart, Line
} from 'recharts';
import { Expense, Category, getSymbol, SUPPORTED_CURRENCIES } from '../types';
import { getExchangeRates } from '../services/geminiService';

interface DashboardProps {
  expenses: Expense[];
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b', '#06b6d4'];

const Dashboard: React.FC<DashboardProps> = ({ expenses }) => {
  const [filter, setFilter] = useState<'all' | 'month' | 'last_month'>('all');
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1 });
  const [isUpdatingRates, setIsUpdatingRates] = useState(false);

  // Update rates when expenses or base currency changes
  useEffect(() => {
    // Fix: Explicitly cast uniqueCurrencies to string[] to resolve Error in file components/Dashboard.tsx on line 27
    const uniqueCurrencies = Array.from(new Set(expenses.map(e => e.currency))) as string[];
    const fetchRates = async () => {
      setIsUpdatingRates(true);
      const newRates = await getExchangeRates(baseCurrency, uniqueCurrencies);
      setRates({ [baseCurrency]: 1, ...newRates });
      setIsUpdatingRates(false);
    };

    if (uniqueCurrencies.length > 0) {
      fetchRates();
    }
  }, [expenses.length, baseCurrency]);

  const filteredExpenses = useMemo(() => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    return expenses.filter(e => {
      const d = new Date(e.date);
      if (filter === 'month') return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
      if (filter === 'last_month') {
        const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
        const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;
        return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
      }
      return true;
    });
  }, [expenses, filter]);

  // Normalize all expenses to base currency for aggregate charts
  const normalizedExpenses = useMemo(() => {
    return filteredExpenses.map(e => ({
      ...e,
      normalizedAmount: e.currency === baseCurrency ? e.amount : e.amount / (rates[e.currency] || 1)
    }));
  }, [filteredExpenses, rates, baseCurrency]);

  const currencyGrouped = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => {
      acc[curr.currency] = (acc[curr.currency] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);
  }, [filteredExpenses]);

  const categoryData = useMemo(() => {
    const summary = normalizedExpenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.normalizedAmount;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(summary).map(key => ({
      name: key,
      value: summary[key]
    }));
  }, [normalizedExpenses]);

  const trendData = useMemo(() => {
    const monthly = normalizedExpenses.reduce((acc, curr) => {
      const date = new Date(curr.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[key] = (acc[key] || 0) + curr.normalizedAmount;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(monthly).sort().map(key => ({
      date: key,
      amount: monthly[key]
    })).slice(-6);
  }, [normalizedExpenses]);

  const totalInBase = normalizedExpenses.reduce((sum, e) => sum + e.normalizedAmount, 0);

  if (expenses.length === 0) {
    return (
      <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-slate-400 h-96">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <p className="text-lg font-medium text-slate-600 mb-2">Financial Insights Await</p>
        <p className="text-sm">Start adding transactions to see your spending landscape.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Financial Health</h2>
          <p className="text-slate-500 text-sm font-medium">Analytics across all currencies</p>
        </div>
        
        <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
          {['all', 'month', 'last_month'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all ${filter === f ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {f === 'all' ? 'LIFETIME' : f.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Unified Total Card */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6">
            <select 
              value={baseCurrency}
              onChange={(e) => setBaseCurrency(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-black text-slate-600 outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.code} {c.symbol}</option>
              ))}
            </select>
          </div>
          
          <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Unified Net Spend</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black text-slate-900 tracking-tighter">
              {/* Fix: Explicitly cast totalInBase to number to resolve Error in file components/Dashboard.tsx on line 170 */}
              {getSymbol(baseCurrency)}{new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(totalInBase as number)}
            </span>
          </div>
          
          <div className="mt-6 flex items-center gap-4">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${isUpdatingRates ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isUpdatingRates ? 'bg-blue-600 animate-pulse' : 'bg-emerald-600'}`}></div>
              {isUpdatingRates ? 'Grounding Rates via Gemini AI...' : 'AI-Estimated Real Time Rates'}
            </div>
          </div>
        </div>

        {/* Breakdown Card */}
        <div className="bg-slate-900 p-8 rounded-3xl shadow-xl text-white">
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Currency mix</h3>
          <div className="space-y-4">
            {Object.entries(currencyGrouped).map(([curr, total]) => (
              <div key={curr} className="flex justify-between items-center group">
                <span className="text-sm font-bold text-slate-400 group-hover:text-white transition-colors">{curr}</span>
                <span className="text-sm font-black font-mono">
                  {/* Fix: Explicitly cast total to number to satisfy Intl.NumberFormat.format overload */}
                  {getSymbol(curr)}{new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 }).format(total as number)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px]">
          <h3 className="text-slate-900 font-black text-lg mb-6 flex items-center gap-2">
            Sector Allocation
            <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded-md uppercase">Normalized to {baseCurrency}</span>
          </h3>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                // Fix: Changed parameter type to any and cast to Number to avoid potential unknown type issues from Recharts library
                formatter={(value: any) => [`${getSymbol(baseCurrency)}${Number(value).toFixed(2)}`, 'Spend']}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px]">
          <h3 className="text-slate-900 font-black text-lg mb-6">Aggregate Velocity</h3>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} dy={10} />
              <YAxis fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} dx={-10} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                // Fix: Changed parameter type to any and cast to Number to avoid potential unknown type issues from Recharts library
                formatter={(value: any) => [`${getSymbol(baseCurrency)}${Number(value).toFixed(2)}`, 'Unified Total']}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#3b82f6" 
                strokeWidth={4} 
                dot={{ r: 6, fill: '#3b82f6', strokeWidth: 0 }} 
                activeDot={{ r: 8, strokeWidth: 0 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
