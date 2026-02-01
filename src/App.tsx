import { useState, useCallback, useRef } from 'react';
import SignatureCanvas from './components/SignatureCanvas';
import { useToast } from './contexts/ToastContext';
import { VerificationMode, VerificationRecord, SignatureFeatures } from './types';
import type { SignatureCanvasRef } from './components/SignatureCanvas';

function App() {
  const { showToast } = useToast();
  const signatureCanvasRef = useRef<SignatureCanvasRef>(null);
  const [threshold, setThreshold] = useState(85);
  const [mode, setMode] = useState<VerificationMode>('dynamic');
  const [hasSignature, setHasSignature] = useState(false);
  const [features, setFeatures] = useState<SignatureFeatures>({
    strokeSpeed: '-',
    strokePressure: '-',
    strokeOrder: '-',
    signDuration: '-'
  });
  const [verificationResult, setVerificationResult] = useState<{
    passed: boolean;
    score: number;
    message: string;
  } | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [records] = useState<VerificationRecord[]>([
    { time: '2025-12-23 14:30', passed: true },
    { time: '2025-12-23 14:25', passed: false },
    { time: '2025-12-23 14:20', passed: true }
  ]);

  const handleSignatureChange = useCallback((hasContent: boolean) => {
    setHasSignature(hasContent);
  }, []);

  const handleClear = useCallback(() => {
    signatureCanvasRef.current?.clear();
    setHasSignature(false);
    setFeatures({
      strokeSpeed: '-',
      strokePressure: '-',
      strokeOrder: '-',
      signDuration: '-'
    });
    setVerificationResult(null);
    showToast('签名已清除', 'success');
  }, [showToast]);

  const handleVerify = useCallback(async () => {
    if (!hasSignature) {
      showToast('请先绘制签名后再进行验证', 'warning', '验证失败');
      return;
    }

    setIsVerifying(true);
    setVerificationResult(null);

    setTimeout(() => {
      const matchScore = Math.floor(Math.random() * 25 + 70);
      const passed = matchScore >= threshold;
      const message = passed ? '签名验证通过！' : '签名验证未通过！';

      setVerificationResult({
        passed,
        score: matchScore,
        message
      });
      setIsVerifying(false);
      showToast(message, passed ? 'success' : 'error', '验证完成');
    }, 1000);
  }, [hasSignature, threshold, showToast]);

  const modeLabels: Record<VerificationMode, string> = {
    dynamic: '动态模式',
    static: '静态模式',
    hybrid: '混合模式'
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span className="text-3xl">✍️</span>
              签名验证系统
            </h1>
            <nav className="flex gap-6">
              <a href="#" className="text-blue-600 font-medium border-b-2 border-blue-600 pb-1">首页</a>
              <a href="#" className="text-gray-600 hover:text-gray-800 transition-colors" onClick={(e) => {
                e.preventDefault();
                showToast('"签名管理"功能正在开发中，敬请期待！', 'info', '功能提示');
              }}>签名管理</a>
              <a href="#" className="text-gray-600 hover:text-gray-800 transition-colors" onClick={(e) => {
                e.preventDefault();
                showToast('"系统设置"功能正在开发中，敬请期待！', 'info', '功能提示');
              }}>系统设置</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">基于模式识别的动态签名验证</h2>
            <p className="text-gray-600 text-lg">利用先进的模式识别技术，实现手写签名的自动化识别与真伪鉴别</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📝</span>
                  签名输入区域
                </h3>
                <SignatureCanvas
                  ref={signatureCanvasRef}
                  onSignatureChange={handleSignatureChange}
                />
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={handleClear}
                    className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                  >
                    清除签名
                  </button>
                  <button
                    onClick={handleVerify}
                    disabled={isVerifying}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isVerifying ? '验证中...' : '验证签名'}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">⚙️</span>
                  验证参数
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">匹配阈值: {threshold}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={threshold}
                      onChange={(e) => setThreshold(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">验证模式:</label>
                    <select
                      value={mode}
                      onChange={(e) => {
                        const newMode = e.target.value as VerificationMode;
                        setMode(newMode);
                        showToast(`已切换到${modeLabels[newMode]}`, 'info', '模式切换');
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value="dynamic">动态模式</option>
                      <option value="static">静态模式</option>
                      <option value="hybrid">混合模式</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📊</span>
                  验证结果
                </h3>
                <div className="min-h-[120px] flex items-center justify-center bg-gray-50 rounded-lg p-4">
                  {isVerifying ? (
                    <div className="text-gray-500 flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      正在验证中...
                    </div>
                  ) : verificationResult ? (
                    <div className={`text-center p-4 rounded-lg w-full ${verificationResult.passed ? 'bg-green-50' : 'bg-red-50'}`}>
                      <div className="text-4xl mb-2">{verificationResult.passed ? '✅' : '❌'}</div>
                      <div className={`text-lg font-semibold mb-1 ${verificationResult.passed ? 'text-green-700' : 'text-red-700'}`}>
                        {verificationResult.message}
                      </div>
                      <div className="text-sm text-gray-600">
                        匹配度: {verificationResult.score}% (阈值: {threshold}%)
                      </div>
                      <div className="text-sm text-gray-600">
                        验证模式: {modeLabels[mode]}
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-400">等待验证...</span>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🔍</span>
                  识别特征
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">笔画速度:</span>
                    <span className="font-medium text-gray-800">{features.strokeSpeed}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">笔画压力:</span>
                    <span className="font-medium text-gray-800">{features.strokePressure}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">笔画顺序:</span>
                    <span className="font-medium text-gray-800">{features.strokeOrder}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600">签名时长:</span>
                    <span className="font-medium text-gray-800">{features.signDuration}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  最近验证记录
                </h3>
                <div className="space-y-2">
                  {records.map((record, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-600 text-sm">{record.time}</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        record.passed 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {record.passed ? '通过' : '未通过'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          © 2025 动态签名验证系统 | 基于模式识别技术
        </div>
      </footer>
    </div>
  );
}

export default App;
