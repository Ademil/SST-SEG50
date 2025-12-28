
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { analyzeSafetyImage } from './services/geminiService';
import { AnalysisResult, HistoryEntry } from './types';
import AnalysisView from './components/AnalysisView';

const STORAGE_KEY = 'safety_guard_history_v1';
const MAX_HISTORY = 10;

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = (newEntry: HistoryEntry) => {
    const updatedHistory = [newEntry, ...history.filter(h => h.id !== newEntry.id)].slice(0, MAX_HISTORY);
    setHistory(updatedHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    if (window.confirm("Deseja realmente excluir todo o histórico de laudos?")) {
      setHistory([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  useEffect(() => {
    if (result && resultRef.current) {
      // Pequeno atraso para garantir que o AnalysisView montou
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [result]);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  }, [cameraStream]);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (err) {
      setError("Não foi possível acessar a câmera. Verifique as permissões do navegador.");
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  useEffect(() => {
    if (showCamera) {
      const restart = async () => {
        if (cameraStream) {
          cameraStream.getTracks().forEach(track => track.stop());
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
          });
          setCameraStream(stream);
          if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (e) {
          setError("Erro ao alternar câmera.");
        }
      };
      restart();
    }
  }, [facingMode]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setImage(dataUrl);
        stopCamera();
        setResult(null);
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const performAnalysis = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeSafetyImage(image);
      setResult(data);
      const newEntry: HistoryEntry = {
        id: Date.now().toString(),
        date: new Date().toLocaleString('pt-BR'),
        image: image,
        result: data
      };
      saveToHistory(newEntry);
    } catch (err: any) {
      setError(err.message || "Falha técnica ao processar o laudo de segurança.");
    } finally {
      setLoading(false);
    }
  };

  const openHistoryItem = (entry: HistoryEntry) => {
    setImage(entry.image);
    setResult(entry.result);
    setError(null);
    setShowCamera(false);
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    stopCamera();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col print:bg-white">
      <canvas ref={canvasRef} className="hidden" />

      {/* App Header */}
      <header className="bg-slate-900 text-white py-4 px-6 print:hidden shadow-lg sticky top-0 z-50 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={reset}>
            <div className="bg-blue-600 p-2 rounded-lg">
              <i className="fas fa-shield-halved text-xl"></i>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight leading-none">SafetyGuard AI</h1>
              <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">SST Professional Suite</span>
            </div>
          </div>
          {(image || showCamera) && (
            <button 
              onClick={reset}
              className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center border border-white/5"
            >
              <i className="fas fa-home mr-2"></i> Início
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8 print:max-w-none print:w-full print:p-0 print:m-0">
        {!image && !showCamera && (
          <div className="max-w-5xl mx-auto animate-fadeIn space-y-12 print:hidden">
            <div className="text-center mb-4">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Inspeção Técnica Digital</h2>
              <p className="text-slate-500 font-medium">Selecione o método de entrada para gerar o laudo ABNT.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div 
                onClick={startCamera}
                className="group cursor-pointer bg-slate-900 text-white rounded-[2.5rem] p-10 text-center hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300 border border-slate-800 hover:border-blue-500 transform hover:-translate-y-1"
              >
                <div className="w-20 h-20 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-xl shadow-blue-600/20">
                  <i className="fas fa-camera text-3xl"></i>
                </div>
                <h3 className="text-2xl font-black mb-3">Captura Direta</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Inicie a câmera para capturar imagens do canteiro de obras em tempo real.
                </p>
                <div className="inline-flex items-center bg-white/10 px-6 py-3 rounded-xl text-blue-400 font-bold group-hover:bg-blue-600 group-hover:text-white transition-all">
                  ABRIR CÂMERA <i className="fas fa-video ml-2"></i>
                </div>
              </div>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group cursor-pointer bg-white border border-slate-200 rounded-[2.5rem] p-10 text-center hover:shadow-2xl transition-all duration-300 border-dashed hover:border-blue-500 transform hover:-translate-y-1"
              >
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                  ref={fileInputRef}
                />
                <div className="w-20 h-20 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <i className="fas fa-file-arrow-up text-3xl"></i>
                </div>
                <h3 className="text-2xl font-black text-slate-800 mb-3 tracking-tight">Análise de Arquivo</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                  Selecione fotos da galeria ou arquivos de vistorias anteriores para processamento.
                </p>
                <div className="inline-flex items-center bg-slate-900 px-6 py-3 rounded-xl text-white font-bold hover:bg-black transition-all">
                  PROCURAR <i className="fas fa-search ml-2"></i>
                </div>
              </div>
            </div>

            {history.length > 0 && (
              <div className="mt-16 animate-fadeIn">
                <div className="flex items-center justify-between mb-8 px-2">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Histórico Recente</h3>
                    <p className="text-slate-500 text-sm font-medium">Acesse laudos emitidos anteriormente.</p>
                  </div>
                  <button 
                    onClick={clearHistory}
                    className="text-slate-400 hover:text-red-500 transition-colors flex items-center text-xs font-bold uppercase tracking-wider"
                  >
                    <i className="fas fa-trash-can mr-2"></i> Limpar
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {history.map((entry) => (
                    <div 
                      key={entry.id}
                      onClick={() => openHistoryItem(entry)}
                      className="group cursor-pointer bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all flex flex-col"
                    >
                      <div className="aspect-[16/10] overflow-hidden relative">
                        <img src={entry.image} alt="Histórico" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 right-3 flex space-x-2">
                          <span className="bg-blue-600 text-white p-1.5 rounded-lg shadow-lg">
                            <i className="fas fa-file-pdf text-[10px]"></i>
                          </span>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-sm ${
                            entry.result.grauDeRisco === 'Alto' ? 'bg-red-500 text-white' : 
                            entry.result.grauDeRisco === 'Médio' ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'
                          }`}>
                            {entry.result.grauDeRisco}
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <h4 className="font-black text-slate-900 text-sm line-clamp-1">{entry.result.atividadeIdentificada}</h4>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-1">{entry.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {showCamera && (
          <div className="fixed inset-0 z-[60] bg-black flex flex-col print:hidden">
            <div className="relative flex-grow flex items-center justify-center overflow-hidden">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-[85%] h-[80%] border border-white/20 rounded-[2rem] relative">
                  <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-blue-500 rounded-tl-3xl"></div>
                  <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-blue-500 rounded-tr-3xl"></div>
                  <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-blue-500 rounded-bl-3xl"></div>
                  <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-blue-500 rounded-br-3xl"></div>
                </div>
              </div>
              <div className="absolute top-8 left-0 right-0 px-8 flex justify-between items-center">
                <button onClick={stopCamera} className="bg-black/40 w-12 h-12 rounded-full text-white backdrop-blur-xl border border-white/10 flex items-center justify-center"><i className="fas fa-times"></i></button>
                <button onClick={toggleCamera} className="bg-black/40 w-12 h-12 rounded-full text-white backdrop-blur-xl border border-white/10 flex items-center justify-center"><i className="fas fa-camera-rotate"></i></button>
              </div>
              <div className="absolute bottom-12 left-0 right-0 flex justify-center">
                <button onClick={capturePhoto} className="w-24 h-24 bg-white/20 p-2 rounded-full backdrop-blur-sm border-2 border-white transition-transform active:scale-90">
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center shadow-2xl"><i className="fas fa-camera text-slate-900 text-2xl"></i></div>
                </button>
              </div>
            </div>
          </div>
        )}

        {image && !result && !loading && (
          <div className="flex flex-col items-center bg-white p-8 sm:p-12 rounded-[3rem] shadow-2xl border border-slate-100 max-w-2xl mx-auto animate-fadeIn mt-10 print:hidden">
            <div className="w-full aspect-[4/3] rounded-[2rem] overflow-hidden mb-10 border-8 border-slate-50 shadow-inner group relative">
              <img src={image} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={reset} className="bg-white text-slate-900 px-8 py-3 rounded-2xl font-black flex items-center shadow-2xl">
                  <i className="fas fa-trash-can mr-3 text-red-500"></i> Descartar
                </button>
              </div>
            </div>
            <button 
              onClick={performAnalysis}
              className="w-full bg-slate-900 hover:bg-black text-white font-black py-6 px-12 rounded-3xl shadow-2xl transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center text-xl"
            >
              <i className="fas fa-microscope mr-4 text-blue-400"></i> GERAR RELATÓRIO COMPLETO
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-40 animate-pulse print:hidden">
            <div className="relative mb-10">
              <div className="w-28 h-28 border-[12px] border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center"><i className="fas fa-brain text-blue-600 text-3xl"></i></div>
            </div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">Analisando Normas...</h3>
            <p className="text-slate-500 mt-4 font-bold animate-bounce">Aguarde, extraindo dados técnicos</p>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto bg-white border-2 border-red-100 p-12 rounded-[3rem] text-center shadow-2xl animate-shake mt-10 print:hidden">
            <i className="fas fa-triangle-exclamation text-6xl text-red-500 mb-6"></i>
            <h4 className="font-black text-2xl text-slate-900 mb-4">Erro na Análise</h4>
            <p className="text-slate-600 mb-10 text-lg">{error}</p>
            <button onClick={performAnalysis} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black shadow-xl hover:bg-black transition-all">Tentar Novamente</button>
          </div>
        )}

        {result && image && (
          <div ref={resultRef} className="print:m-0 print:w-full">
            <AnalysisView result={result} image={image} />
          </div>
        )}
      </main>

      <footer className="mt-auto py-12 bg-white border-t border-slate-200 print:hidden text-center">
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em]">© 2024 SafetyGuard AI Specialist System</p>
      </footer>

      <style>{`
        @media print {
          body { overflow: visible !important; height: auto !important; }
        }
      `}</style>
    </div>
  );
};

export default App;
