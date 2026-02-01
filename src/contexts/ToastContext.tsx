import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { ToastType } from '@/types';

interface ToastContextType {
  showToast: (message: string, type?: ToastType['type'], title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const showToast = useCallback((message: string, type: ToastType['type'] = 'info', title?: string) => {
    const id = Date.now().toString();
    const newToast: ToastType = { id, message, type, title };

    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const ToastContainer: React.FC<{ toasts: ToastType[] }> = ({ toasts }) => {
  return (
    <div className="fixed top-5 right-5 z-[1000] flex flex-col gap-3">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastType }> = ({ toast }) => {
  const { message, type, title } = toast;

  const icons: Record<ToastType['type'], string> = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌',
  };

  const titles: Record<ToastType['type'], string> = {
    info: '提示',
    success: '成功',
    warning: '警告',
    error: '错误',
  };

  const borderColors: Record<ToastType['type'], string> = {
    info: 'border-l-blue-500',
    success: 'border-l-emerald-500',
    warning: 'border-l-amber-500',
    error: 'border-l-red-500',
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-lg flex items-center gap-3 min-w-[300px] max-w-[400px] p-4 border-l-4 ${borderColors[type]} animate-slide-in`}
    >
      <span className="text-2xl flex-shrink-0">{icons[type]}</span>
      <div className="flex-1">
        <div className="font-semibold text-sm text-gray-800 mb-1">
          {title || titles[type]}
        </div>
        <div className="text-sm text-slate-500">{message}</div>
      </div>
      <button
        className="bg-transparent border-none text-xl cursor-pointer text-slate-400 w-6 h-6 flex items-center justify-center rounded hover:bg-slate-100 hover:text-slate-600 transition-all"
        onClick={() => {}}
      >
        ×
      </button>
    </div>
  );
};
