
import React, { useState } from 'react';
import { Category, Expense, SUPPORTED_CURRENCIES } from '../types';
import { parseSmartExpense, analyzeReceipt } from '../services/geminiService';
import ReceiptScanner from './ReceiptScanner';

interface ExpenseFormProps {
  onAdd: (expense: Omit<Expense, 'id'>) => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAdd }) => {
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [category, setCategory] = useState<Category>(Category.Other);
  const [note, setNote] = useState('');
  const [smartInput, setSmartInput] = useState('');
  const [isAILoading, setIsAILoading] = useState(false);
  const [showSmart, setShowSmart] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount)) return;

    onAdd({
      amount: numAmount,
      currency,
      category,
      note,
      date: new Date().toISOString().split('T')[0]
    });

    setAmount('');
    setNote('');
    setCategory(Category.Other);
  };

  const handleSmartSubmit = async () => {
    if (!smartInput.trim()) return;
    setIsAILoading(true);
    try {
      const result = await parseSmartExpense(smartInput);
      if (result.amount !== undefined) {
        onAdd({
          amount: result.amount,
          currency: result.currency?.toUpperCase() || 'USD',
          category: (result.category as Category) || Category.Other,
          note: result.note || 'Smart Entry',
          date: new Date().toISOString().split('T')[0]
        });
        setSmartInput('');
        setShowSmart(false);
      }
    } catch (err) {
      console.error(err);
      alert("AI parsing failed. Please use manual entry.");
    } finally {
      setIsAILoading(false);
    }
  };

  const handleReceiptCapture = async (base64Image: string) => {
    setIsScannerOpen(false);
    setIsAILoading(true);
    try {
      const result = await analyzeReceipt(base64Image);
      if (result.amount !== undefined) {
        onAdd({
          amount: result.amount,
          currency: result.currency?.toUpperCase() || 'USD',
          category: (result.category as Category) || Category.Other,
          note: result.note || 'Receipt Scan',
          date: new Date().toISOString().split('T')[0]
        });
      }
    } catch (err) {
      console.error(err);
      alert("Receipt analysis failed. Please try again.");
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 relative overflow-hidden">
      {isAILoading && (
        <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-md transition-all">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-600/10 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="mt-6 text-blue-600 font-black text-sm uppercase tracking-widest animate-pulse">Gemini AI Thinking...</p>
        </div>
      )}

      {isScannerOpen && (
        <ReceiptScanner 
          onCapture={handleReceiptCapture} 
          onClose={() => setIsScannerOpen(false)} 
        />
      )}

      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Add Transaction</h2>
        <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsScannerOpen(true)}
              className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-all"
              title="Scan Receipt"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <button 
              onClick={() => setShowSmart(!showSmart)}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all ${showSmart ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-50 text-slate-400 hover:text-slate-600'}`}
            >
              {showSmart ? 'Magic Mode' : 'Smart entry'}
            </button>
        </div>
      </div>

      {showSmart ? (
        <div className="space-y-4">
          <div className="bg-blue-50/50 border border-blue-100/50 p-4 rounded-2xl">
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mb-1">PROMPT TIPS</p>
            <p className="text-xs text-blue-800 leading-relaxed font-medium">"Dinner last night for 45 EUR", "Gas 3000 JPY", "Bought coffee for 4.50 pounds"</p>
          </div>
          <textarea
            value={smartInput}
            onChange={(e) => setSmartInput(e.target.value)}
            className="w-full p-5 border-2 border-slate-100 rounded-3xl focus:border-blue-500 outline-none transition-all h-32 text-sm font-medium resize-none text-slate-900"
            placeholder="What did you spend?"
          />
          <button
            onClick={handleSmartSubmit}
            disabled={isAILoading || !smartInput.trim()}
            className="w-full bg-blue-600 text-white py-4 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-700 disabled:opacity-50 transition-all shadow-xl shadow-blue-100"
          >
            Auto-Extract & Save
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Value & Currency</label>
              <div className="flex gap-2 group">
                <div className="relative">
                  <select 
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="appearance-none w-28 p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-sm text-slate-900 transition-all cursor-pointer pr-8"
                  >
                    {SUPPORTED_CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>{c.code}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="flex-1 p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none transition-all font-black text-lg text-slate-900 placeholder:text-slate-300"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Classification</label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="appearance-none w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-sm text-slate-900 transition-all cursor-pointer pr-8"
                >
                  {Object.values(Category).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reference Note</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none transition-all font-medium text-sm text-slate-900"
              placeholder="Coffee with team..."
            />
          </div>
          <button
            type="submit"
            className="w-full bg-slate-900 text-white py-4 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200"
          >
            Confirm Transaction
          </button>
        </form>
      )}
    </div>
  );
};

export default ExpenseForm;
