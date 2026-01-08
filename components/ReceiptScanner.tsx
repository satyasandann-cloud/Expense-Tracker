
import React, { useRef, useState, useEffect } from 'react';

interface ReceiptScannerProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsReady(true);
        }
      } catch (err) {
        setError("Could not access camera. Please check permissions.");
        console.error(err);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-md aspect-[3/4] bg-slate-900 rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center text-white text-center p-6">
            <p>{error}</p>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            {/* Overlay */}
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                <div className="w-full h-full border-2 border-dashed border-white/40 rounded-lg"></div>
            </div>
            <div className="absolute bottom-4 inset-x-0 text-center text-white/60 text-xs font-medium uppercase tracking-widest">
                Align Receipt in Frame
            </div>
          </>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between w-full max-w-md px-8">
        <button
          onClick={onClose}
          className="text-white bg-white/10 p-4 rounded-full hover:bg-white/20 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          onClick={takePhoto}
          disabled={!isReady}
          className="bg-white p-2 rounded-full shadow-lg transform active:scale-95 transition-transform disabled:opacity-50"
        >
          <div className="w-16 h-16 border-4 border-slate-900 rounded-full flex items-center justify-center">
             <div className="w-12 h-12 bg-slate-900 rounded-full"></div>
          </div>
        </button>

        <div className="w-14"></div> {/* Spacer for balance */}
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ReceiptScanner;
