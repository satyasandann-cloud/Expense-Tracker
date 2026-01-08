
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
    
    const expenseDate = new Date(e.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    
    // Set hours to 0 to compare dates accurately without time interference
    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);
    
    const matchesStartDate = !start || expenseDate >= start;
    const matchesEndDate = !end || expenseDate <= end;

    return matchesSearch && matchesStartDate && matchesEndDate;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const exportToCSV = () => {
    if (expenses.length === 0) return;
    const headers = ["Date", "Category", "Amount", "Currency", "Note"];
    const rows = expenses.map(e => [e.date, e.category, e.amount, e.currency, e.note]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "expenses_global.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const importFromCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n");
      
      const newExpenses: Expense[] = lines.slice(1)
        .filter(line => line.trim() !== "")
        .map(line => {
          const parts = line.split(",");
          return {
            id: crypto.randomUUID(),
            date: parts[0] || new Date().toISOString().split('T')[0],
            category: parts[1] as Category || Category.Other,
            amount: parseFloat(parts[2]) || 0,
            currency: parts[3] || 'USD',
            note: parts[4] || ""
          };
        });
      
      onBulkAdd(newExpenses);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 border-b border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Transaction History</h2>
            <p className="text-sm text-slate-500 font-medium">{filteredExpenses.length} transactions found</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-all"
            >
              Export CSV
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-100 transition-all"
            >
              Import CSV
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={importFromCSV} 
              accept=".csv" 
              className="hidden" 
            />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <input
              type="text"
              placeholder="Search by note, category or currency..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-sm font-bold text-slate-900 transition-all"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-4 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-sm font-bold text-slate-900 transition-all"
              />
              {!startDate && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none uppercase font-black tracking-widest">From Date</span>}
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-4 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-sm font-bold text-slate-900 transition-all"
              />
              {!endDate && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none uppercase font-black tracking-widest">To Date</span>}
            </div>
          </div>

          <div className="md:col-span-1">
            <button
              onClick={clearFilters}
              title="Clear Filters"
              className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400 hover:text-red-500 rounded-2xl transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
            <tr>
              <th className="px-8 py-5">Date</th>
              <th className="px-8 py-5">Category</th>
              <th className="px-8 py-5">Note</th>
              <th className="px-8 py-5 text-right">Amount</th>
              <th className="px-8 py-5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredExpenses.length > 0 ? filteredExpenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-8 py-6 text-xs text-slate-500 font-bold">{expense.date}</td>
                <td className="px-8 py-6">
                  <span className="px-3 py-1 rounded-full text-[9px] font-black bg-slate-100 text-slate-600 uppercase tracking-wider">
                    {expense.category}
                  </span>
                </td>
                <td className="px-8 py-6 text-sm text-slate-900 font-black truncate max-w-[240px]">{expense.note}</td>
                <td className="px-8 py-6 text-sm text-right font-black text-slate-900">
                  <span className="text-[10px] text-slate-400 mr-2 font-black uppercase">{expense.currency}</span>
                  {getSymbol(expense.currency)}{new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 }).format(expense.amount)}
                </td>
                <td className="px-8 py-6 text-right">
                  <button
                    onClick={() => onDelete(expense.id)}
                    className="text-slate-200 hover:text-red-500 p-2 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center">
                  <div className="flex flex-col items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-100 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <p className="text-slate-400 font-bold">No transactions match your filters.</p>
                    <button onClick={clearFilters} className="mt-2 text-blue-600 font-black text-xs uppercase tracking-widest hover:underline">Reset Filters</button>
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
