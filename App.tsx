import React, { useState, useEffect, useCallback } from 'react';
import { 
  Sparkles, 
  Play, 
  RefreshCw, 
  Film, 
  Wand2,
  Lock,
  ChevronRight,
  Github
} from 'lucide-react';
import { FileUploadZone } from './components/FileUploadZone';
import { CharacterSelector } from './components/CharacterSelector';
import { TerminalLogs } from './components/TerminalLogs';
import { FileUpload, AppStatus, LogEntry } from './types';
import * as GeminiService from './services/geminiService';

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);
  
  // Character State
  const [characterImages, setCharacterImages] = useState<FileUpload[]>([]);
  const [selectedCharIndex, setSelectedCharIndex] = useState<number>(0);
  
  // Motion State
  const [motionVideo, setMotionVideo] = useState<FileUpload | null>(null);
  const [motionPrompt, setMotionPrompt] = useState<string>("");
  
  // App State
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    setLogs(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    }]);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const keyExists = await GeminiService.checkApiKey();
        setHasKey(keyExists);
        if (keyExists) {
          addLog("API Key detected. System ready.", "success");
        } else {
          addLog("Waiting for API Key selection...", "warning");
        }
      } catch (e) {
        console.error(e);
      }
    };
    init();
  }, []);

  const handleConnectKey = async () => {
    try {
      await GeminiService.promptForApiKey();
      // Wait a moment for potential state update in background or user action
      setTimeout(async () => {
        const keyExists = await GeminiService.checkApiKey();
        setHasKey(keyExists);
        if (keyExists) {
          addLog("API Key connected successfully.", "success");
        }
      }, 1000);
    } catch (error) {
      addLog("Failed to connect API key.", "error");
    }
  };

  // Character Handlers
  const handleAddCharacter = (file: FileUpload) => {
    setCharacterImages(prev => [...prev, file]);
    // Auto select the newly added image
    setSelectedCharIndex(characterImages.length); 
    addLog(`Character "${file.file.name}" uploaded.`, "info");
  };

  const handleDeleteCharacter = (index: number) => {
    const newImages = characterImages.filter((_, i) => i !== index);
    setCharacterImages(newImages);
    
    // Adjust selection logic
    if (newImages.length === 0) {
      setSelectedCharIndex(0);
    } else if (selectedCharIndex === index) {
      // If we deleted the selected one, pick the previous one or the first one
      setSelectedCharIndex(Math.max(0, index - 1));
    } else if (selectedCharIndex > index) {
      // If we deleted one before the selected one, shift index left
      setSelectedCharIndex(selectedCharIndex - 1);
    }
    // If selectedCharIndex < index, it remains valid
  };

  const handleGenerate = async () => {
    const selectedCharacter = characterImages[selectedCharIndex];

    if (!selectedCharacter) {
      addLog("Please upload a character reference image.", "error");
      return;
    }

    // Determine motion source
    let finalPrompt = motionPrompt;

    setStatus(AppStatus.ANALYZING_MOTION);
    
    try {
      // Step 1: Analyze Motion Video if present
      if (motionVideo) {
        addLog("Analyzing motion video structure...", "info");
        try {
          const analysis = await GeminiService.analyzeMotion(motionVideo);
          addLog(`Motion analyzed: "${analysis}"`, "success");
          finalPrompt = analysis;
        } catch (err) {
          addLog("Failed to analyze video. Please try a shorter clip or use a text prompt.", "error");
          setStatus(AppStatus.ERROR);
          return;
        }
      } else if (!finalPrompt) {
         addLog("No motion source provided. Please upload a video or type a prompt.", "error");
         setStatus(AppStatus.IDLE);
         return;
      }

      // Step 2: Generate Animation
      setStatus(AppStatus.GENERATING_VIDEO);
      addLog(`Initializing Veo 3.1 generation...`, "info");
      addLog(`Applying character reference: ${selectedCharacter.file.name}`, "info");
      
      const videoUri = await GeminiService.generateAnimation(
        selectedCharacter,
        finalPrompt,
        (msg) => addLog(msg, "info")
      );

      setResultUrl(videoUri);
      setStatus(AppStatus.COMPLETE);
      addLog("Rendering complete. Video ready.", "success");

    } catch (error: any) {
      console.error(error);
      const msg = error.message || "Unknown error occurred";
      if (msg.includes("Requested entity was not found")) {
        addLog("API Key Session Expired or Invalid. Please reconnect.", "error");
        setHasKey(false);
      } else {
        addLog(`Error: ${msg}`, "error");
      }
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-brand-500/30">
      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-400 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Film className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                SCAIL<span className="text-brand-400">.web</span>
              </h1>
              <p className="text-xs text-slate-400 font-mono">MOTION TRANSFER STUDIO</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <a 
               href="https://teal024.github.io/SCAIL/" 
               target="_blank" 
               rel="noreferrer"
               className="hidden md:flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
             >
               <Github size={14} />
               Original SCAIL Paper
             </a>
            {!hasKey ? (
               <button 
                onClick={handleConnectKey}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/50 text-amber-400 rounded-lg text-sm font-medium hover:bg-amber-500/20 transition-all"
               >
                 <Lock size={14} />
                 Connect Paid API Key
               </button>
            ) : (
               <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full text-xs font-medium">
                 <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                 System Online
               </div>
            )}
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* API Key Blocker */}
            {!hasKey && (
              <div className="glass-panel p-6 rounded-xl border-l-4 border-amber-500 relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold text-white mb-2">Access Required</h3>
                  <p className="text-sm text-slate-300 mb-4">
                    To use the high-fidelity Veo (Video Generation) model, a paid Google Cloud Project API key is required.
                  </p>
                  <button 
                    onClick={handleConnectKey}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors flex justify-center items-center gap-2"
                  >
                    Select Project & Key <ChevronRight size={16} />
                  </button>
                  <p className="mt-3 text-xs text-slate-500">
                    See <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline hover:text-amber-400">billing documentation</a> for details.
                  </p>
                </div>
              </div>
            )}

            {/* Step 1: Character */}
            <div className={`transition-opacity duration-500 ${!hasKey ? 'opacity-50 pointer-events-none' : ''}`}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white border border-slate-700">1</div>
                <h2 className="text-lg font-semibold">Character Reference</h2>
              </div>
              
              <CharacterSelector
                images={characterImages}
                selectedIndex={selectedCharIndex}
                onSelect={setSelectedCharIndex}
                onUpload={handleAddCharacter}
                onDelete={handleDeleteCharacter}
              />
            </div>

            {/* Step 2: Motion */}
            <div className={`transition-opacity duration-500 ${!hasKey ? 'opacity-50 pointer-events-none' : ''}`}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white border border-slate-700">2</div>
                <h2 className="text-lg font-semibold">Motion Source</h2>
              </div>
              
              <div className="space-y-4">
                <FileUploadZone 
                  id="motion-upload"
                  label="Reference Motion Video"
                  subLabel="MP4, WebM (Max 10MB, Short clip < 5s)"
                  accept="video/*"
                  icon="video"
                  currentFile={motionVideo}
                  onFileSelect={setMotionVideo}
                />
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-800"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#020617] px-2 text-slate-500">Or Describe Motion</span>
                  </div>
                </div>

                <div>
                  <textarea 
                    value={motionPrompt}
                    onChange={(e) => setMotionPrompt(e.target.value)}
                    placeholder={motionVideo ? "Analyzing video will auto-fill this..." : "Describe the action (e.g., 'A character dancing hip-hop with high energy')"}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all h-24 resize-none"
                    disabled={!!motionVideo} // Disable manual input if video is provided (to encourage video analysis flow)
                  />
                  {motionVideo && (
                    <p className="text-xs text-brand-400 mt-1 flex items-center gap-1">
                      <Sparkles size={10} />
                      AI will extract motion prompt from video
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleGenerate}
              disabled={!hasKey || characterImages.length === 0 || (!motionVideo && !motionPrompt) || status === AppStatus.ANALYZING_MOTION || status === AppStatus.GENERATING_VIDEO}
              className={`
                w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2
                transition-all duration-300 shadow-lg
                ${status === AppStatus.ANALYZING_MOTION || status === AppStatus.GENERATING_VIDEO
                  ? 'bg-slate-800 cursor-wait' 
                  : (!hasKey || characterImages.length === 0)
                    ? 'bg-slate-800 opacity-50 cursor-not-allowed'
                    : 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-brand-500/25 hover:shadow-brand-500/40 hover:-translate-y-0.5'
                }
              `}
            >
              {status === AppStatus.ANALYZING_MOTION && (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  Analyzing Motion...
                </>
              )}
              {status === AppStatus.GENERATING_VIDEO && (
                <>
                  <Wand2 className="animate-pulse" size={20} />
                  Generating Animation...
                </>
              )}
              {(status === AppStatus.IDLE || status === AppStatus.COMPLETE || status === AppStatus.ERROR) && (
                <>
                  <Play size={20} fill="currentColor" />
                  Generate Animation
                </>
              )}
            </button>
          </div>

          {/* Right Column: Preview & Terminal */}
          <div className="lg:col-span-7 flex flex-col gap-6 h-full min-h-[600px]">
            
            {/* Preview Area */}
            <div className="flex-1 glass-panel rounded-xl overflow-hidden relative flex items-center justify-center bg-black/40 border-slate-800">
              {resultUrl ? (
                <div className="w-full h-full flex flex-col">
                  <video 
                    src={resultUrl} 
                    controls 
                    autoPlay 
                    loop 
                    className="w-full h-full object-contain bg-black"
                  />
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur text-xs px-3 py-1 rounded-full text-brand-300 border border-brand-500/30">
                    Generated with Veo
                  </div>
                </div>
              ) : (
                <div className="text-center p-8">
                  <div className="w-20 h-20 rounded-full bg-slate-900/50 flex items-center justify-center mx-auto mb-4 border border-slate-800">
                    <Film className="text-slate-700" size={32} />
                  </div>
                  <h3 className="text-slate-400 font-medium mb-1">Preview Output</h3>
                  <p className="text-slate-600 text-sm max-w-xs mx-auto">
                    Your generated animation will appear here after processing.
                  </p>
                </div>
              )}
              
              {/* Loading Overlay */}
              {(status === AppStatus.ANALYZING_MOTION || status === AppStatus.GENERATING_VIDEO) && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-8">
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-t-2 border-brand-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-3 border-r-2 border-indigo-500 rounded-full animate-spin-reverse"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="text-white opacity-50 animate-pulse" size={24} />
                    </div>
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2">Processing</h2>
                  <p className="text-slate-400 text-sm text-center animate-pulse">
                    {status === AppStatus.ANALYZING_MOTION ? "Analyzing motion dynamics..." : "Synthesizing new video frames..."}
                  </p>
                </div>
              )}
            </div>

            {/* Terminal Log */}
            <div className="h-64 shrink-0">
               <TerminalLogs logs={logs} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;