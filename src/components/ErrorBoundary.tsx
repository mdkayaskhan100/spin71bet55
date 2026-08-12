import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  private static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary caught a rendering crash]:", error, errorInfo);
    this.setState({ errorInfo });
    
    // Push crash log to localStorage for diagnostic purposes
    try {
      localStorage.setItem('last_app_crash', JSON.stringify({
        message: error.message,
        stack: error.stack,
        time: new Date().toISOString()
      }));
    } catch (_) {}
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#081a1a] border-2 border-red-500/30 w-full max-w-md rounded-[32px] shadow-2xl p-8 relative overflow-hidden flex flex-col text-center items-center">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 shadow-lg border border-red-500/20 mb-6 shrink-0">
              <AlertTriangle size={32} className="animate-bounce" />
            </div>

            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-3">
              সমস্যা হচ্ছে / Something Went Wrong
            </h3>
            
            <p className="text-xs font-bold text-teal-200/70 uppercase tracking-widest mb-6 leading-relaxed">
              সিস্টেম লোড করতে সমস্যা হচ্ছে। অনুগ্রহ করে পৃষ্ঠাটি রিফ্রেশ করুন অথবা অ্যাডমিনের সাথে যোগাযোগ করুন।
            </p>

            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 w-full text-left mb-6 font-mono text-[10px] text-red-400 overflow-x-auto max-h-32 no-scrollbar">
              <p className="font-bold text-white uppercase tracking-wider mb-1">Error Diagnostic Log:</p>
              <p>{this.state.error?.message || "Render compilation mismatch"}</p>
              {this.state.error?.stack && (
                <p className="opacity-50 mt-1 whitespace-pre-wrap">{this.state.error.stack.split('\n').slice(0, 3).join('\n')}</p>
              )}
            </div>

            <div className="flex gap-4 w-full">
              <button 
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                className="flex-1 px-5 py-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-teal-200 font-black text-xs uppercase tracking-widest transition-all"
              >
                পাস করুন / Ignore
              </button>
              <button 
                onClick={this.handleReset}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-5 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} className="animate-spin" />
                রিফ্রেশ / Refresh
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Global listener for async/promise rejections
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    console.error('[Unhandled Promise Rejection caught globally]:', event.reason);
    
    // We can show a temporary non-blocking popup so users know something failed asynchronously
    const isIgnore = event.reason?.message?.includes('Quota') || event.reason?.message?.includes('permissions');
    if (isIgnore) return;

    // Show a popup
    const popupId = 'async-error-popup';
    let popup = document.getElementById(popupId);
    if (!popup) {
      popup = document.createElement('div');
      popup.id = popupId;
      popup.className = 'fixed bottom-6 right-6 z-[99999] bg-[#0d9488] border border-red-500/30 text-white rounded-[24px] shadow-2xl p-6 max-w-sm flex flex-col gap-3 transition-all duration-300 transform translate-y-0';
      popup.innerHTML = `
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500 shrink-0 border border-red-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-triangle"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div class="flex-1">
            <h4 class="text-sm font-black uppercase tracking-tight">সার্ভিসে সমস্যা হচ্ছে</h4>
            <p class="text-[10px] font-bold text-teal-100 uppercase tracking-wider mt-1 leading-relaxed">
              সার্ভিস লোড করতে সাময়িক সমস্যা হচ্ছে। অনুগ্রহ করে ইন্টারনেট কানেকশন চেক করুন।
            </p>
          </div>
          <button id="close-async-err-btn" class="p-1 hover:bg-white/10 rounded-lg text-teal-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      `;
      document.body.appendChild(popup);
      
      const closeBtn = document.getElementById('close-async-err-btn');
      if (closeBtn) {
        closeBtn.onclick = () => {
          popup?.remove();
        };
      }
      
      // Auto dismiss after 10 seconds
      setTimeout(() => {
        popup?.remove();
      }, 10000);
    }
  });
}
