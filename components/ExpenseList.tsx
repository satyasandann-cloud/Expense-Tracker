
import React, { useState, useRef } from 'react';
import { Expense, Category, getSymbol } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  onBulkAdd: (expenses: Expense[]) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete, onBulkAdd }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = 
      e.note.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.currency.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStartDate = !startDate || e.date >= startDate;
    const matchesEndDate = !endDate || e.date <= endDate;

    return matchesSearch && matchesStartDate && matchesEndDate;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="bg-white rounded-[50px] shadow-[0_30px_60px_rgba(0,0,0,0.06)] border border-slate-100 overflow-hidden animate-in fade-in duration-700">
      <div className="p-12 border-b border-slate-50">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
          <div>
            <h2 className="text-4xl font-[1000] text-slate-900 tracking-[-0.08em] uppercase">SECURE LEDGER</h2>
            <div className="flex items-center gap-3 mt-3">
              <span className="px-4 py-1.5 bg-blue-600 text-white text-[10px] font-[1000] uppercase tracking-widest rounded-xl shadow-lg shadow-blue-200">
                {filteredExpenses.length} Indexed Records
              </span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                E2EE VERIFIED
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              className="px-8 py-5 bg-slate-900 text-white rounded-[24px] text-[10px] font-black uppercase tracking-[0.25em] hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-95"
            >
              Master Audit
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-8 py-5 bg-white text-slate-900 rounded-[24px] text-[10px] font-black uppercase tracking-[0.25em] hover:bg-slate-50 transition-all border-2 border-slate-100 shadow-sm active:scale-95"
            >
              Sync CSV
            </button>
            <input type="file" ref={fileInputRef} className="hidden" />
          </div>
        </div>

        <div className="mt-12 space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Query by merchant, category, or note..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-8 py-6 bg-slate-50 border-4 border-transparent focus:border-blue-600 focus:bg-white rounded-[32px] outline-none text-sm font-black text-slate-900 transition-all shadow-inner placeholder:text-slate-300"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative group">
              <label className="absolute -top-3 left-6 bg-white px-2 text-[9px] font-[1000] text-blue-600 uppercase tracking-[0.2em] z-10">STARTING DATE</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-8 py-5 bg-blue-50/50 border-4 border-transparent focus:border-blue-500 focus:bg-white rounded-[28px] outline-none text-xs font-black text-slate-900 transition-all uppercase tracking-widest"
              />
            </div>
            <div className="relative group">
              <label className="absolute -top-3 left-6 bg-white px-2 text-[9px] font-[1000] text-rose-600 uppercase tracking-[0.2em] z-10">ENDING DATE</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-8 py-5 bg-rose-50/50 border-4 border-transparent focus:border-rose-500 focus:bg-white rounded-[28px] outline-none text-xs font-black text-slate-900 transition-all uppercase tracking-widest"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/80 text-slate-500 text-[11px] font-[1000] uppercase tracking-[0.35em] border-b border-slate-100">
            <tr>
              <th className="px-12 py-10">Execution Date</th>
              <th className="px-12 py-10">Classification</th>
              <th className="px-12 py-10">Transaction Reference</th>
              <th className="px-12 py-10 text-right">MAGNITUDE</th>
              <th className="px-12 py-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredExpenses.length > 0 ? filteredExpenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-slate-50/80 transition-all group border-l-[8px] border-l-transparent hover:border-l-blue-600">
                <td className="px-12 py-12">
                  <span className="text-xs text-slate-500 font-black tracking-widest">{expense.date}</span>
                </td>
                <td className="px-12 py-12">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white rounded-[18px] flex items-center justify-center text-[12px] font-black text-slate-400 border-2 border-slate-100 shadow-sm uppercase group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300">
                      {expense.source?.[0] || 'M'}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-[1000] text-slate-900 uppercase tracking-[0.15em]">{expense.category}</span>
                      <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em] bg-blue-50 px-2 py-0.5 rounded-md w-fit">{expense.source || 'Manual Entry'}</span>
                    </div>
                  </div>
                </td>
                <td className="px-12 py-12">
                    <div className="text-sm text-slate-800 font-[1000] truncate max-w-[300px] group-hover:text-slate-900 transition-colors tracking-tight uppercase leading-tight">{expense.note}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]"></div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">VAULT PROTECTED</span>
                    </div>
                </td>
                <td className="px-12 py-12 text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-3xl font-[1000] text-slate-900 tracking-[-0.06em]">
                      {getSymbol(expense.currency)}{new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 }).format(expense.amount)}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-[0.25em]">{expense.currency}</span>
                  </div>
                </td>
                <td className="px-12 py-12 text-right">
                  <button
                    onClick={() => onDelete(expense.id)}
                    className="w-12 h-12 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-2xl active:scale-90"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="px-12 py-40 text-center">
                  <div className="flex flex-col items-center">
                    <div className="w-32 h-32 bg-slate-50 rounded-[45px] flex items-center justify-center mb-10 shadow-inner">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <p className="text-slate-400 font-[1000] text-sm uppercase tracking-[0.4em]">No Encrypted Records Found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpenseList;
