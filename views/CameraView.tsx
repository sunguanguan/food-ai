
import React, { useState, useRef, useEffect } from 'react';
import { identifyFood, ScanMode } from '../services/geminiService';
import { Meal } from '../types';

interface CameraViewProps {
  onClose: () => void;
  onIdentified: (meal: Partial<Meal>, imageUrl: string) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onClose, onIdentified }) => {
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [identifiedResult, setIdentifiedResult] = useState<Partial<Meal> | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [mode, setMode] = useState<ScanMode>('Scan Food');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
        }
      } catch (err) {
        console.error("Camera access error:", err);
      }
    }
    if (!identifiedResult) {
      startCamera();
    }
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, [identifiedResult]);

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/jpeg', 0.85);
  };

  const processImage = async (imageUrl: string) => {
    setIsIdentifying(true);
    setCapturedImage(imageUrl);
    const base64String = imageUrl.split(',')[1];
    try {
      const mealData = await identifyFood(base64String, mode);
      setIdentifiedResult(mealData);
      setIsIdentifying(false);
      // Stop stream to save battery
      streamRef.current?.getTracks().forEach(track => track.stop());
    } catch (err) {
      console.error(err);
      alert(`AI scan failed. Please try again.`);
      setIsIdentifying(false);
      setCapturedImage(null);
    }
  };

  const handleCapture = () => {
    if (isIdentifying || identifiedResult) return;
    const img = captureFrame();
    if (img) processImage(img);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => processImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const getModeColorClass = () => {
    switch(mode) {
      case 'Barcode': return 'text-blue-400 border-blue-400 bg-blue-400';
      case 'Nutrition Label': return 'text-purple-400 border-purple-400 bg-purple-400';
      default: return 'text-primary border-primary bg-primary';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col h-screen overflow-hidden font-display">
      {/* Background: Camera or Captured Image */}
      <div className="absolute inset-0 z-0">
        {capturedImage ? (
          <img src={capturedImage} className="w-full h-full object-cover opacity-60 transition-opacity duration-1000" alt="Captured" />
        ) : (
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Top Navigation */}
      <div className="relative z-20 flex items-center justify-between p-4 pt-12">
        <button 
          onClick={onClose}
          className="flex items-center justify-center size-12 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-white"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
        {!identifiedResult && (
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-full flex items-center gap-2">
            <div className={`size-2 rounded-full animate-pulse ${getModeColorClass().split(' ')[2]}`}></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-white/90">
              {mode} Active
            </span>
          </div>
        )}
      </div>

      {/* Frame / Result Area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8">
        {!identifiedResult ? (
          <div className={`w-full relative transition-all duration-700 ${
            mode === 'Barcode' ? 'max-w-[340px] aspect-[16/6]' : 
            mode === 'Nutrition Label' ? 'max-w-[280px] aspect-[3/4]' : 
            'max-w-[320px] aspect-square'
          }`}>
            <div className="absolute inset-0 rounded-[40px] shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] z-0 border border-white/10"></div>
            
            {/* Corners */}
            <div className={`absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 rounded-tl-[40px] ${getModeColorClass().split(' ')[1]}`}></div>
            <div className={`absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 rounded-tr-[40px] ${getModeColorClass().split(' ')[1]}`}></div>
            <div className={`absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 rounded-bl-[40px] ${getModeColorClass().split(' ')[1]}`}></div>
            <div className={`absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 rounded-br-[40px] ${getModeColorClass().split(' ')[1]}`}></div>

            {isIdentifying && (
              <div className={`absolute inset-x-4 h-1 rounded-full animate-[scan_2s_infinite] ${getModeColorClass().split(' ')[2]} shadow-[0_0_15px_currentColor]`}></div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-sm bg-surface-dark/90 backdrop-blur-2xl rounded-[40px] p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-500">
             <div className="flex flex-col items-center text-center gap-6">
                <div className={`size-20 rounded-full flex items-center justify-center ${getModeColorClass().split(' ')[2]} shadow-2xl`}>
                  <span className="material-symbols-outlined text-black text-4xl font-black">restaurant</span>
                </div>
                <div>
                  <h3 className="text-[#9db9a6] text-[10px] font-black uppercase tracking-[0.2em] mb-2">AI Result Found</h3>
                  <h2 className="text-white text-3xl font-black tracking-tight">{identifiedResult.name}</h2>
                  <div className="flex items-center justify-center gap-3 mt-4">
                     <span className="bg-primary/10 text-primary text-[10px] font-black px-3 py-1 rounded-full border border-primary/20">{identifiedResult.calories} kcal</span>
                     <span className="bg-white/5 text-white/50 text-[10px] font-black px-3 py-1 rounded-full">{mode}</span>
                  </div>
                </div>
                
                <div className="w-full grid grid-cols-2 gap-4 mt-2">
                   <button 
                     onClick={() => {
                        setIdentifiedResult(null);
                        setCapturedImage(null);
                     }}
                     className="py-4 rounded-2xl bg-white/5 text-white/50 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                   >
                     Retake
                   </button>
                   <button 
                     onClick={() => onIdentified(identifiedResult, capturedImage!)}
                     className="py-4 rounded-2xl bg-primary text-black text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all"
                   >
                     Add Meal
                   </button>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Mode Switches */}
      {!identifiedResult && (
        <div className="relative z-20 flex flex-col items-center gap-6 pb-12 w-full px-6">
          <div className="flex p-1.5 bg-black/40 backdrop-blur-3xl rounded-[24px] border border-white/10">
            {(['Scan Food', 'Nutrition Label', 'Barcode'] as ScanMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-5 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${
                  mode === m 
                    ? `bg-white text-black shadow-lg` 
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {m.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-around w-full max-w-sm">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white"
            >
              <span className="material-symbols-outlined">photo_library</span>
            </button>
            
            <button 
              onClick={handleCapture}
              disabled={isIdentifying}
              className={`size-24 rounded-full border-[6px] border-white/20 p-1 flex items-center justify-center transition-all ${isIdentifying ? 'opacity-50 scale-90' : 'active:scale-95'}`}
            >
               <div className={`size-full rounded-full ${getModeColorClass().split(' ')[2]} shadow-xl`}></div>
            </button>

            <button className="size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
              <span className="material-symbols-outlined">flash_off</span>
            </button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
      <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />

      <style>{`
        @keyframes scan {
          0% { top: 10%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: 90%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default CameraView;
