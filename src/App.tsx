import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Baby, CheckCircle2, Clock, Activity, Heart, X, Star } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Stage = {
  id: number;
  label: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
};

const STAGES: Stage[] = [
  { id: 1, label: 'Prep', subtitle: 'Early Labor', description: 'Branch Manager Michael is supervising the Head Chef (Bree) as she is prepared.', icon: <Clock className="w-6 h-6" /> },
  { id: 2, label: 'Bake', subtitle: 'Active Labor', description: 'Head Chef Bree is preheating the oven. Michael is checking the delivery route!', icon: <Activity className="w-6 h-6" /> },
  { id: 3, label: 'Box', subtitle: 'Transition', description: 'Bree is stretching the dough to the limit! Michael is providing quality assurance.', icon: <Heart className="w-6 h-6" /> },
  { id: 4, label: 'On the way', subtitle: 'Pushing', description: 'She is in the window! Michael is prepping the delivery box while Bree finishes the bake.', icon: <Activity className="w-6 h-6" /> },
  { id: 5, label: 'Delivery', subtitle: 'Birth', description: 'She was delivered by Michael and Bree! Welcome to the world, Lola!', icon: <Baby className="w-6 h-6" /> },
];

type Sticker = {
  id: string;
  type: string;
  x: number;
  y: number;
  rotate: number;
};

type Note = {
  id: string;
  text: string;
  timestamp: string;
};

type Review = {
  id: string;
  rating: number;
  comment: string;
  timestamp: string;
};

type AppState = {
  currentStage: number;
  customMessage: string;
  lastUpdated: string;
  notes: Note[];
  stickers: Sticker[];
  reviews: Review[];
};

const DEFAULT_STATE: AppState = {
  currentStage: 1,
  customMessage: "Status: Preparing for the big delivery!",
  lastUpdated: new Date().toISOString(),
  notes: [],
  stickers: [],
  reviews: [],
};

const STICKER_TYPES = ['🍕', '👶', '🍼', '🧷', '🤰', '🏥', '📦', '🚚', '🥒', '🥯', '🍩', '💰', '💎', '🏝️', '✈️', '🌙'];

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('lola-tracker-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_STATE,
          ...parsed,
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
          reviews: Array.isArray(parsed.reviews) ? parsed.reviews : []
        };
      } catch (e) {
        return DEFAULT_STATE;
      }
    }
    return DEFAULT_STATE;
  });

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [error, setError] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [tempRating, setTempRating] = useState(5);
  const [tempComment, setTempComment] = useState('');

  useEffect(() => {
    localStorage.setItem('lola-tracker-state', JSON.stringify(state));
  }, [state]);

  const handleAdminAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'baby') {
      setIsAuthorized(true);
      setError('');
    } else {
      setError('Wrong password, Dad! Try again.');
      setPassword('');
    }
  };

  const addReview = (e: React.FormEvent) => {
    e.preventDefault();
    const newReview: Review = {
      id: Math.random().toString(36).substr(2, 9),
      rating: tempRating,
      comment: tempComment.trim(),
      timestamp: new Date().toISOString()
    };
    setState(prev => ({
      ...prev,
      reviews: [newReview, ...prev.reviews].slice(0, 20) // Keep last 20
    }));
    setTempComment('');
  };

  const updateStage = (stageId: number) => {
    setState(prev => ({
      ...prev,
      currentStage: stageId,
      lastUpdated: new Date().toISOString()
    }));
  };

  const updateMessage = (msg: string) => {
    setState(prev => ({
      ...prev,
      customMessage: msg,
      lastUpdated: new Date().toISOString()
    }));
  };

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      text: noteInput,
      timestamp: new Date().toISOString()
    };
    setState(prev => ({
      ...prev,
      notes: [newNote, ...prev.notes].slice(0, 50) // Keep last 50
    }));
    setNoteInput('');
  };

  const addSticker = (type?: string) => {
    const newSticker: Sticker = {
      id: Math.random().toString(36).substr(2, 9),
      type: type || STICKER_TYPES[Math.floor(Math.random() * STICKER_TYPES.length)],
      x: Math.random() * 80 + 10, // 10% to 90%
      y: Math.random() * 80 + 10,
      rotate: Math.random() * 60 - 30 // -30 to 30 deg
    };
    setState(prev => ({
      ...prev,
      stickers: [...prev.stickers, newSticker]
    }));
  };

  const clearStickers = () => {
    setState(prev => ({ ...prev, stickers: [] }));
  };

  const currentStageData = STAGES.find(s => s.id === state.currentStage) || STAGES[0];

  return (
    <div className="min-h-screen bg-[#E5E5E5] font-sans text-[#333] flex flex-col relative overflow-x-hidden">
      {/* Background Stickers */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <AnimatePresence>
          {state.stickers?.map((sticker) => (
            <motion.div
              key={sticker.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.6, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              className="absolute text-4xl"
              style={{ 
                left: `${sticker.x}%`, 
                top: `${sticker.y}%`, 
                rotate: `${sticker.rotate}deg` 
              }}
            >
              {sticker.type}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header className="bg-[#006491] text-white p-3 shadow-md flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="bg-white p-1 rounded-sm shadow-inner">
            <div className="w-8 h-8 bg-[#006491] rounded-sm flex items-center justify-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1/2 bg-[#E31837]" />
               <div className="z-10 flex flex-col items-center justify-center gap-0.5">
                  <div className="flex gap-0.5">
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  </div>
                  <div className="flex gap-0.5">
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  </div>
               </div>
            </div>
          </div>
          <h1 className="text-xl font-black tracking-tighter italic uppercase">Lola Tracker</h1>
        </div>
        <button 
          onClick={() => setIsAdminOpen(true)}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
          aria-label="Admin Settings"
        >
          <Settings className="w-6 h-6" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 max-w-md mx-auto w-full space-y-4 relative z-10">
        {/* Skeuomorphic Tracker Container */}
        <section className="bg-[#D1D1D1] rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_4px_10px_rgba(0,0,0,0.2)] border border-[#B0B0B0] p-4 pt-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:10px_10px]" />
          
          <div className="relative z-10 text-center mb-6">
            <h2 className="text-[#E31837] text-3xl font-black italic uppercase tracking-tighter drop-shadow-sm">
              Lola Tracker<span className="text-xs align-top">®</span>
            </h2>
            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-tight mt-1 leading-tight max-w-[250px] mx-auto">
              Know the status of your delivery, from the moment she's prepared to the second she arrives!
            </p>
          </div>

          {/* The Blue Box */}
          <div className="bg-gradient-to-b from-[#006491] to-[#004d70] rounded-xl p-6 shadow-[0_10px_20px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.3)] border border-[#003d59] relative">
            
            {/* The Progress Bar (Pill Style) */}
            <div className="relative h-14 bg-[#003d59] rounded-full shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] overflow-hidden p-1 border border-[#002d42]">
              <motion.div 
                className="h-full rounded-full bg-gradient-to-b from-[#FF8C00] via-[#FF4500] to-[#E31837] shadow-[0_2px_5px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.4)] relative overflow-hidden"
                initial={{ width: "20%" }}
                animate={{ width: `${(state.currentStage / STAGES.length) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              >
                {/* Diagonal Stripes Animation */}
                <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_15px,white_15px,white_30px)] animate-move-stripes" />
                
                {/* Glossy Overlay */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-full" />
              </motion.div>
            </div>

            {/* Status Text */}
            <div className="mt-6 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={state.currentStage}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="space-y-1"
                >
                  <h3 className="text-white text-xl font-black italic uppercase tracking-tighter">
                    {state.currentStage === 5 ? "MMM, SHE'S THERE" : `MMM, SHE'S ${currentStageData.label.toUpperCase()}`}
                  </h3>
                  <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest">
                    — {state.currentStage === 5 ? "We hope you're enjoying your baby!" : currentStageData.subtitle.toUpperCase()} —
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            
            <div className="absolute bottom-1 right-3 text-[8px] text-white/20 font-bold italic uppercase">
              Patent Pending
            </div>
          </div>

          {/* Stage Labels */}
          <div className="mt-6 flex justify-between px-2">
            {STAGES.map((stage) => (
              <div key={stage.id} className="flex flex-col items-center gap-1 w-1/5">
                <div className={cn(
                  "w-2 h-2 rounded-full transition-all duration-500",
                  stage.id <= state.currentStage ? "bg-[#E31837] shadow-[0_0_5px_#E31837]" : "bg-gray-400"
                )} />
                <span className={cn(
                  "text-[8px] font-black uppercase tracking-tighter text-center leading-none",
                  stage.id === state.currentStage ? "text-[#006491]" : "text-gray-500"
                )}>
                  {stage.label}
                </span>
                <span className={cn(
                  "text-[6px] font-bold uppercase tracking-tight text-center leading-none opacity-60",
                  stage.id === state.currentStage ? "text-[#006491]" : "text-gray-400"
                )}>
                  {stage.subtitle}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Description Card */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#006491]">
            {currentStageData.icon}
            <div className="flex flex-col">
              <h4 className="font-black italic uppercase tracking-tight text-lg leading-tight">{currentStageData.label} Status</h4>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{currentStageData.subtitle}</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 leading-tight font-medium">
            {currentStageData.description}
          </p>
          <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Updated: {new Date(state.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <div className="bg-[#E31837] text-white text-[10px] font-black px-2 py-0.5 rounded italic uppercase">
              Live
            </div>
          </div>
        </section>

        {/* Custom Message */}
        <section className="bg-[#E31837] rounded-lg shadow-md p-4 text-center">
           <p className="text-white font-black italic uppercase tracking-tight text-sm">
             "{state.customMessage}"
           </p>
        </section>

        {/* Tip Your Delivery Woman */}
        <section className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          <div className="bg-[#006491] p-2 text-white text-[10px] font-black uppercase italic tracking-wider">
            Tip your delivery woman (Bree)
          </div>
          <div className="p-4 grid grid-cols-2 gap-2">
            {[
              { label: '$5 Million', icon: '💰' },
              { label: '$10 Billion', icon: '💎' },
              { label: 'A Small Island', icon: '🏝️' },
              { label: 'XL Pickle', icon: '🥒' },
              { label: "Michael's 401k", icon: '✈️' },
              { label: 'The Moon', icon: '🌙' }
            ].map((tip) => (
              <button 
                key={tip.label}
                onClick={() => addSticker(tip.icon)}
                className="bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded p-3 flex flex-col items-center gap-1 transition-colors group"
              >
                <span className="text-xl group-active:scale-150 transition-transform">{tip.icon}</span>
                <span className="text-[10px] font-black text-[#006491] uppercase italic">{tip.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Note of Encouragement */}
        <section className="bg-white rounded-lg border border-gray-200 p-3 space-y-3">
          <form onSubmit={addNote} className="flex gap-2 items-center">
            <input 
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Leave a note of encouragement..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded p-2 text-[10px] text-gray-700 font-bold uppercase italic outline-none focus:border-[#006491]"
            />
            <button 
              type="submit"
              className="bg-[#E31837] text-white text-[10px] font-black px-4 py-2 rounded shadow-sm uppercase italic active:scale-95 transition-transform"
            >
              Send
            </button>
          </form>
          
          {/* Notes Feed */}
          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {state.notes?.map((note) => (
                <motion.div 
                  key={note.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-blue-50/50 border-l-2 border-[#006491] p-2 rounded-r"
                >
                  <p className="text-[10px] font-bold text-gray-700 italic">"{note.text}"</p>
                  <span className="text-[8px] text-gray-400 uppercase font-black">
                    {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
            {state.notes.length === 0 && (
              <p className="text-[10px] text-gray-400 text-center italic py-2">No notes yet. Be the first to cheer them on!</p>
            )}
          </div>
        </section>

        {/* Rating Section */}
        <section className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          <div className="bg-[#006491] p-2 text-white text-[10px] font-black uppercase italic tracking-wider">
            Mother's Delivery Experience Rating
          </div>
          <div className="p-4 space-y-4">
            <div className="flex flex-col items-center gap-2">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">Bree, how is the labor going?</p>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(i => (
                  <button 
                    key={i} 
                    onClick={() => setTempRating(i)}
                    className="transition-all active:scale-125"
                  >
                    <Star 
                      className={cn(
                        "w-8 h-8 transition-colors",
                        i <= tempRating ? "fill-[#FFD700] text-[#FFD700]" : "text-gray-200"
                      )} 
                    />
                  </button>
                ))}
              </div>
            </div>
            
            <form onSubmit={addReview} className="space-y-2">
              <textarea 
                value={tempComment}
                onChange={(e) => setTempComment(e.target.value)}
                placeholder="Add a small comment (optional)..."
                className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-[10px] text-gray-700 font-bold uppercase italic outline-none focus:border-[#006491] min-h-[50px]"
              />
              <button 
                type="submit"
                className="w-full bg-[#006491] text-white text-[10px] font-black py-2 rounded shadow-sm uppercase italic active:scale-95 transition-transform"
              >
                Post Review
              </button>
            </form>

            {/* Reviews Feed */}
            <div className="space-y-2 pt-2 border-t border-gray-100 max-h-[150px] overflow-y-auto">
              <AnimatePresence initial={false}>
                {state.reviews?.map((review) => (
                  <motion.div 
                    key={review.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-yellow-50/30 p-2 rounded border-l-2 border-[#FFD700]"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(i => (
                          <Star 
                            key={i} 
                            className={cn(
                              "w-2 h-2",
                              i <= review.rating ? "fill-[#FFD700] text-[#FFD700]" : "text-gray-200"
                            )} 
                          />
                        ))}
                      </div>
                      <span className="text-[7px] text-gray-400 font-black uppercase">
                        {new Date(review.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {review.comment && <p className="text-[9px] font-bold text-gray-700 italic leading-tight">"{review.comment}"</p>}
                  </motion.div>
                ))}
              </AnimatePresence>
              {(!state.reviews || state.reviews.length === 0) && (
                <p className="text-[8px] text-gray-400 text-center italic py-1">No reviews yet. Bree, tell us how you're feeling!</p>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Admin Modal */}
      <AnimatePresence>
        {isAdminOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            >
              <div className="bg-[#006491] p-4 text-white flex justify-between items-center">
                <h3 className="font-bold uppercase tracking-tight flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Dad's Control Panel
                </h3>
                <button onClick={() => { setIsAdminOpen(false); setIsAuthorized(false); setPassword(''); setError(''); }}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6">
                {!isAuthorized ? (
                  <form onSubmit={handleAdminAccess} className="space-y-4">
                    <p className="text-sm text-gray-600">Enter the secret password to update the delivery status.</p>
                    <div className="space-y-2">
                      <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-[#006491] outline-none transition-colors"
                        autoFocus
                      />
                      {error && <p className="text-red-500 text-xs font-bold">{error}</p>}
                    </div>
                    <button 
                      type="submit"
                      className="w-full bg-[#E31837] text-white font-bold py-3 rounded-xl shadow-lg hover:bg-[#c41530] transition-colors uppercase italic"
                    >
                      Unlock Controls
                    </button>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">Update Stage</label>
                      <div className="grid grid-cols-1 gap-2">
                        {STAGES.map((stage) => (
                          <button
                            key={stage.id}
                            onClick={() => updateStage(stage.id)}
                            className={cn(
                              "text-left p-3 rounded-xl border-2 font-bold transition-all flex items-center justify-between",
                              state.currentStage === stage.id 
                                ? "bg-[#006491] border-[#006491] text-white" 
                                : "border-gray-100 hover:border-gray-200 text-gray-700"
                            )}
                          >
                            <div className="flex flex-col">
                              <span>{stage.id}. {stage.label}</span>
                              <span className="text-[10px] opacity-60 uppercase tracking-widest">{stage.subtitle}</span>
                            </div>
                            {state.currentStage === stage.id && <CheckCircle2 className="w-5 h-5" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">Custom Message</label>
                      <textarea 
                        value={state.customMessage}
                        onChange={(e) => updateMessage(e.target.value)}
                        placeholder="Type a silly update..."
                        className="w-full p-3 border-2 border-gray-100 rounded-xl focus:border-[#006491] outline-none transition-colors min-h-[80px] text-sm"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={clearStickers}
                        className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl shadow-sm uppercase italic text-xs"
                      >
                        Clear Stickers
                      </button>
                      <button 
                        onClick={() => setIsAdminOpen(false)}
                        className="flex-[2] bg-[#006491] text-white font-bold py-3 rounded-xl shadow-lg uppercase italic"
                      >
                        Done Updating
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
