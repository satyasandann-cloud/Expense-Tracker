
import React, { useState, useEffect, useMemo } from 'react';
import { Expense } from './types';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Dashboard from './components/Dashboard';
import { getFinancialInsights } from './services/geminiService';
import { encryptData, decryptData } from './services/securityService';

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [insights, setInsights] = useState<string>("");
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  
  // Filtering State
  const [filterMonth, setFilterMonth] = useState<string>("0"); // "0" for All
  const [filterYear, setFilterYear] = useState<string>(new Date().getFullYear().toString());
  
  // Security State
  const [vaultKey, setVaultKey] = useState<string>("");
  const [isLocked, setIsLocked] = useState(true);
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState("");

  // Load and Decrypt
  const handleUnlock = async () => {
    const savedVault = localStorage.getItem('encrypted_vault');
    if (!savedVault) {
      setVaultKey(pinInput);
      setIsLocked(false);
      return;
    }

    try {
      const decrypted = await decryptData(savedVault, pinInput);
      setExpenses(decrypted);
      setVaultKey(pinInput);
      setIsLocked(false);
      setError("");
    } catch (e) {
      setError("AUTHENTICATION FAILED: MASTER KEY MISMATCH.");
    }
  };

  // Encrypt and Save
  useEffect(() => {
    if (!isLocked && vaultKey) {
      const saveToVault = async () => {
        const cipher = await encryptData(expenses, vaultKey);
        localStorage.setItem('encrypted_vault', cipher);
      };
      saveToVault();
    }
  }, [expenses, isLocked, vaultKey]);

  const addExpense = (newExpense: Omit<Expense, 'id'>) => {
    const expenseWithId: Expense = { ...newExpense, id: crypto.randomUUID() };
    setExpenses(prev => [expenseWithId, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const bulkAddExpenses = (newExpenses: Expense[]) => {
    setExpenses(prev => [...newExpenses, ...prev]);
  };

  const generateInsights = async () => {
    if (expenses.length === 0) return;
    setIsInsightLoading(true);
    const text = await getFinancialInsights(expenses);
    setInsights(text);
    setIsInsightLoading(false);
  };

  // Global Filter Logic
  const filteredData = useMemo(() => {
    return expenses.filter(e => {
      const [year, month] = e.date.split('-');
      const yearMatch = filterYear === "0" || year === filterYear;
      const monthMatch = filterMonth === "0" || parseInt(month).toString() === filterMonth;
      return yearMatch && monthMatch;
    });
  }, [expenses, filterMonth, filterYear]);

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-slate-900 p-12 rounded-[50px] shadow-[0_0_100px_rgba(37,99,235,0.15)] border border-slate-800 text-center animate-in fade-in zoom-in duration-700">
          <div className="w-24 h-24 bg-blue-600 rounded-[35%] mx-auto flex items-center justify-center mb-10 shadow-[0_20px_40px_rgba(37,99,235,0.4)] border-4 border-blue-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-4xl font-[1000] text-white tracking-[-0.05em] mb-4 uppercase leading-[0.9]">SPENDSMART<br/><span className="text-blue-500">SECURE VAULT</span></h1>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.2em] mb-10 opacity-60">Zero-Knowledge Hardware Encryption</p>
          
          <input 
            type="password"
            maxLength={6}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
            className="w-full bg-slate-800/50 border-2 border-slate-700 focus:border-blue-500 rounded-3xl py-6 text-center text-4xl tracking-[0.8em] text-white outline-none transition-all mb-6 placeholder:opacity-10"
            placeholder="000000"
          />
          
          {error && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mb-6 px-4 py-2 bg-rose-500/10 rounded-xl">{error}</p>}
          
          <button 
            onClick={handleUnlock}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-3xl font-[1000] text-sm uppercase tracking-[0.25em] shadow-[0_10px_30px_rgba(37,99,235,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            DECRYPT RECORDS
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfdff] pb-12">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-[18px] text-white shadow-[0_10px_20px_rgba(37,99,235,0.2)]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-[1000] text-slate-900 tracking-[-0.08em] leading-none uppercase">SPENDSMART</h1>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">ENCRYPTED VAULT ACTIVE</span>
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-4 bg-slate-50 p-2 rounded-[24px] border border-slate-100">
            <select 
              value={filterMonth} 
              onChange={(e) => setFilterMonth(e.target.value)}
              className="bg-transparent text-[10px] font-black uppercase tracking-widest text-slate-600 px-3 py-2 outline-none cursor-pointer hover:text-blue-600 transition-colors"
            >
              <option value="0">All Months</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={(i + 1).toString()}>
                  {new Date(0, i).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
            <div className="w-[1px] h-4 bg-slate-200"></div>
            <select 
              value={filterYear} 
              onChange={(e) => setFilterYear(e.target.value)}
              className="bg-transparent text-[10px] font-black uppercase tracking-widest text-slate-600 px-3 py-2 outline-none cursor-pointer hover:text-blue-600 transition-colors"
            >
              <option value="0">All Years</option>
              <option value="2023">2023</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>

          <nav className="flex gap-2 bg-slate-100/50 p-1.5 rounded-[22px] border border-slate-100">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest rounded-[16px] transition-all duration-300 ${activeTab === 'dashboard' ? 'bg-white shadow-[0_8px_15px_rgba(0,0,0,0.05)] text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Insights
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest rounded-[16px] transition-all duration-300 ${activeTab === 'history' ? 'bg-white shadow-[0_8px_15_rgba(0,0,0,0.05)] text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Ledger
            </button>
            <button 
              onClick={() => { setIsLocked(true); setPinInput(""); setVaultKey(""); }}
              className="ml-2 w-12 h-12 flex items-center justify-center bg-rose-50 text-rose-500 rounded-[16px] hover:bg-rose-500 hover:text-white transition-all shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-10">
            <ExpenseForm onAdd={addExpense} onBulkAdd={bulkAddExpenses} />
            
            <div className="bg-slate-900 p-10 rounded-[45px] shadow-2xl text-white border border-slate-800 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-48 w-48" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <h3 className="font-black text-[12px] uppercase tracking-[0.3em] text-blue-400 flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse shadow-[0_0_10px_rgba(96,165,250,0.8)]"></div>
                  Security Audit Engine
                </h3>
                <button 
                  onClick={generateInsights}
                  disabled={isInsightLoading || filteredData.length === 0}
                  className="bg-white/10 hover:bg-white/20 p-4 rounded-2xl transition-all disabled:opacity-30 active:scale-90"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isInsightLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
              <div className="text-xs leading-relaxed text-slate-400 min-h-[160px] bg-slate-950/40 p-8 rounded-[32px] border border-slate-800/60 whitespace-pre-wrap relative z-10 font-bold">
                {insights || (filteredData.length > 0 ? "Unlock detailed financial vulnerability reports for selected period." : "Database Locked or No Records for Period.")}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            {activeTab === 'dashboard' ? (
              <Dashboard expenses={filteredData} />
            ) : (
              <ExpenseList expenses={filteredData} onDelete={deleteExpense} onBulkAdd={bulkAddExpenses} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
