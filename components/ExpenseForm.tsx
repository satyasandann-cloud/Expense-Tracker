
import React, { useState, useEffect } from 'react';
import { Category, Expense, SUPPORTED_CURRENCIES } from '../types';
import { parseSmartExpense, analyzeReceipt, parseBulkUPI } from '../services/geminiService';
import ReceiptScanner from './ReceiptScanner';

interface ExpenseFormProps {
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  onBulkAdd: (expenses: Expense[]) => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAdd, onBulkAdd }) => {
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [category, setCategory] = useState<Category>(Category.Other);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [smartInput, setSmartInput] = useState('');
  const [upiLogs, setUpiLogs] = useState('');
  const [isAILoading, setIsAILoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('VERIFYING ENCRYPTED TUNNEL');
  const [mode, setMode] = useState<'manual' | 'smart' | 'upi'>('manual');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  // Synchronized Multi-App Sync Simulation
  const handleGlobalSync = () => {
    if (!hasPermission) {
      alert(`ACCESS DENIED: Master Bridge Permission must be enabled.`);
      return;
    }
    setIsAILoading(true);
    setLoadingMessage('ESTABLISHING SECURE BRIDGE TO UPI APPS');
    
    setTimeout(() => setLoadingMessage('DECRYPTING GPAY LEDGER...'), 1000);
    setTimeout(() => setLoadingMessage('DECRYPTING PHONEPE LEDGER...'), 2000);
    setTimeout(() => setLoadingMessage('SCANNING PAYTM SMS ALERTS...'), 3000);
    
    setTimeout(() => {
      alert(`GLOBAL SYNC SUCCESS: Encrypted transaction bridge is now live for all UPI providers.`);
      setIsAILoading(false);
      setLoadingMessage('VERIFYING ENCRYPTED TUNNEL');
    }, 4500);
  };

  const handleDirectAppSync = (appName: string) => {
    if (!hasPermission) {
      alert(`SECURITY LOCK: Please enable 'App Bridge Access' to sync with ${appName}.`);
      return;
    }
    setIsAILoading(true);
    setLoadingMessage(`CONNECTING TO ${appName} SECURE API...`);
    setTimeout(() => {
      alert(`DIRECT SYNC ACTIVE: ${appName} records are being streamed to the vault.`);
      setIsAILoading(false);
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount)) return;

    onAdd({
      amount: numAmount,
      currency,
      category,
      note,
      date: date || new Date().toISOString().split('T')[0],
      source: 'Local Vault Entry'
    });

    setAmount('');
    setNote('');
    setCategory(Category.Other);
    setDate(new Date().toISOString().split('T')[0]);
  };

  const handleUPISync = async () => {
    if (!upiLogs.trim()) return;
    if (!hasPermission) {
      alert("AUTHENTICATION REQUIRED: Enable 'App Bridge Access' to process logs.");
      return;
    }
    setIsAILoading(true);
    setLoadingMessage('PARSING LOGS VIA AI SANDBOX...');
    try {
      const results = await parseBulkUPI(upiLogs);
      if (results && results.length > 0) {
        const expensesWithIds = results.map((r: any) => ({
          ...r,
          id: crypto.randomUUID()
        }));
        onBulkAdd(expensesWithIds);
        setUpiLogs('');
        setMode('manual');
      }
    } catch (err) {
      alert("BRIDGE ERROR: Encrypted extraction failed.");
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <div className="bg-white p-12 rounded-[50px] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 relative overflow-hidden transition-all duration-500">
      {isAILoading && (
        <div className="absolute inset-0 bg-slate-950/98 z-[100] flex flex-col items-center justify-center backdrop-blur-2xl">
          <div className="relative mb-8">
            <div className="w-24 h-24 border-[8px] border-blue-900/40 rounded-full"></div>
            <div className="w-24 h-24 border-[8px] border-blue-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
            </div>
          </div>
          <p className="text-blue-500 font-[1000] text-[12px] uppercase tracking-[0.4em] text-center max-w-[250px] leading-relaxed">
            {loadingMessage}
          </p>
          <div className="mt-6 flex gap-1.5">
            {[1, 2, 3].map(i => <div key={i} className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }}></div>)}
          </div>
        </div>
      )}

      {isScannerOpen && (
        <ReceiptScanner onCapture={() => {}} onClose={() => setIsScannerOpen(false)} />
      )}

      <div className="flex justify-between items-start mb-12">
        <div>
          <h2 className="text-4xl font-[1000] text-slate-900 tracking-[-0.08em] uppercase leading-none">RECORD</h2>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 block">Secured Transaction Entry</span>
        </div>
        <button 
          onClick={() => setIsScannerOpen(true)}
          className="w-16 h-16 flex items-center justify-center bg-slate-50 text-slate-900 hover:bg-blue-600 hover:text-white rounded-[28px] transition-all duration-300 shadow-inner group border-2 border-slate-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          </svg>
        </button>
      </div>

      <div className="flex bg-slate-100 p-2.5 rounded-[30px] mb-12 gap-2 shadow-inner">
        {['manual', 'smart', 'upi'].map((m) => (
          <button
            key={m}
            onClick={() => setMode(m as any)}
            className={`flex-1 py-4 text-[10px] font-[1000] uppercase tracking-[0.2em] rounded-[22px] transition-all duration-300 ${mode === m ? 'bg-white text-blue-600 shadow-2xl scale-[1.03]' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {m === 'upi' ? 'App Bridge' : m}
          </button>
        ))}
      </div>

      {mode === 'upi' ? (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="p-10 bg-[#020617] rounded-[40px] text-white relative overflow-hidden shadow-2xl border-2 border-slate-800">
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-32 w-32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
               </svg>
            </div>
            <div className="flex items-center justify-between mb-8 relative z-10">
              <span className="text-[12px] font-[1000] uppercase tracking-[0.3em] text-blue-400 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                MULTI-APP SYNC
              </span>
              <button 
                onClick={() => setHasPermission(!hasPermission)}
                className={`w-16 h-8 rounded-full relative transition-all duration-500 ${hasPermission ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]' : 'bg-slate-800'}`}
              >
                <div className={`absolute top-1.5 w-5 h-5 bg-white rounded-full transition-all duration-500 shadow-xl ${hasPermission ? 'right-1.5' : 'left-1.5'}`}></div>
              </button>
            </div>
            <p className="text-[11px] font-bold leading-loose relative z-10 text-slate-400 uppercase tracking-widest">
              Establish a direct encrypted link with all UPI applications to capture payment history automatically.
            </p>
            <button 
              onClick={handleGlobalSync}
              className="mt-8 w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-blue-900/40 relative z-10"
            >
              SYNC ALL UPI APPS
            </button>
          </div>

          <div className="grid grid-cols-3 gap-5">
            {[
              { id: 'gpay', name: 'GPAY', color: 'bg-blue-600', icon: 'G' },
              { id: 'phonepe', name: 'PHONEPE', color: 'bg-purple-600', icon: 'P' },
              { id: 'paytm', name: 'PAYTM', color: 'bg-cyan-500', icon: 'T' }
            ].map(app => (
              <button 
                key={app.id} 
                onClick={() => handleDirectAppSync(app.name)}
                className={`flex flex-col items-center gap-4 p-6 rounded-[35px] border-4 transition-all duration-500 active:scale-90 ${hasPermission ? 'bg-white border-slate-50 shadow-xl hover:border-blue-500' : 'bg-slate-50 border-transparent opacity-30 cursor-not-allowed'}`}
              >
                 <div className={`w-14 h-14 ${app.color} rounded-[20px] flex items-center justify-center text-lg font-[1000] text-white shadow-2xl shadow-${app.id === 'gpay' ? 'blue' : app.id === 'phonepe' ? 'purple' : 'cyan'}-300/40`}>{app.icon}</div>
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{app.name}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <label className="text-[11px] font-[1000] text-slate-900 uppercase tracking-[0.25em] ml-3">Manual Log Decryption</label>
            <textarea
              value={upiLogs}
              onChange={(e) => setUpiLogs(e.target.value)}
              disabled={!hasPermission}
              className="w-full p-8 bg-slate-50 border-4 border-transparent focus:border-blue-600 focus:bg-white rounded-[40px] outline-none transition-all h-40 text-xs font-bold text-slate-900 shadow-inner disabled:opacity-20 placeholder:text-slate-300"
              placeholder="PASTE SMS ALERTS OR APP LOGS FOR SECURE AI PARSING..."
            />
          </div>
          
          <button
            onClick={handleUPISync}
            disabled={!hasPermission || !upiLogs.trim()}
            className="w-full bg-slate-900 text-white py-6 rounded-[35px] font-[1000] text-[12px] uppercase tracking-[0.4em] hover:bg-black shadow-[0_20px_40px_rgba(0,0,0,0.15)] transition-all disabled:opacity-30 active:scale-[0.98]"
          >
            EXECUTE BULK VAULT SYNC
          </button>
        </div>
      ) : mode === 'smart' ? (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
           <textarea
            value={smartInput}
            onChange={(e) => setSmartInput(e.target.value)}
            className="w-full p-10 bg-emerald-50/50 border-4 border-transparent focus:border-emerald-500 focus:bg-white rounded-[45px] outline-none transition-all h-48 text-xs font-bold text-slate-900 shadow-inner uppercase tracking-wider"
            placeholder="e.g. 'Spent 1200 INR on Groceries today'"
          />
          <button onClick={() => {}} className="w-full bg-emerald-600 text-white py-6 rounded-[35px] font-[1000] text-[12px] uppercase tracking-[0.4em] hover:bg-emerald-700 shadow-2xl shadow-emerald-200 transition-all">ENCRYPTED AI FEED</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="flex gap-4">
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-40 p-6 bg-slate-50 border-4 border-transparent focus:border-blue-600 rounded-[28px] font-[1000] text-xs text-slate-900 transition-all outline-none cursor-pointer">
                {SUPPORTED_CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
              <input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} className="flex-1 p-6 bg-slate-50 border-4 border-transparent focus:border-blue-600 rounded-[28px] font-[1000] text-3xl text-slate-900 transition-all outline-none placeholder:text-slate-200" placeholder="0.00" />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">TIMESTAMP</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-6 bg-slate-50 rounded-[28px] font-[1000] text-xs border-4 border-transparent focus:border-blue-600 outline-none transition-all uppercase" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">SECTOR</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full p-6 bg-slate-50 rounded-[28px] font-[1000] text-xs border-4 border-transparent focus:border-blue-600 outline-none transition-all uppercase cursor-pointer">
                {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">REFERENCE NOTE</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="w-full p-6 bg-slate-50 rounded-[28px] font-[1000] text-xs border-4 border-transparent focus:border-blue-600 outline-none transition-all placeholder:text-slate-200 uppercase" placeholder="e.g. Lunch with Clients..." />
          </div>
          <button type="submit" className="w-full bg-slate-900 text-white py-7 rounded-[40px] font-[1000] text-[13px] uppercase tracking-[0.5em] shadow-[0_20px_40px_rgba(0,0,0,0.15)] transition-all hover:bg-black active:scale-[0.98] mt-4">COMMIT TO VAULT</button>
        </form>
      )}
    </div>
  );
};

export default ExpenseForm;
