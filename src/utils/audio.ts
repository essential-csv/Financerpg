/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Synthesize arcade retro sound chimes with the Web Audio API without needing external assets
let audioCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

export const playCoinSound = () => {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Quick double tone retro click
    osc.frequency.setValueAtTime(523.25, now); // C5
    gain.gain.setValueAtTime(0.08, now);
    
    osc.frequency.setValueAtTime(880.00, now + 0.07); // A5
    gain.gain.setValueAtTime(0.08, now + 0.07);
    
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    
    osc.start(now);
    osc.stop(now + 0.28);
  } catch (e) {
    console.warn('Web Audio playback failed', e);
  }
};

export const playLevelUpSound = () => {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Epic ascending chord fanfares (C Major arpeggio progression)
    const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4, E4, G4, C5, E5, G5, C6
    
    freqs.forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const timeStart = now + index * 0.09;
      
      osc.frequency.setValueAtTime(frequency, timeStart);
      gain.gain.setValueAtTime(0.12, timeStart);
      gain.gain.exponentialRampToValueAtTime(0.01, timeStart + 0.4);
      
      osc.start(timeStart);
      osc.stop(timeStart + 0.45);
    });
  } catch (e) {
    console.warn('Web Audio level up failed', e);
  }
};

export const playQuestCompleteSound = () => {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Play dual harmonic notification bleep
    const freqs = [440.00, 659.25, 880.00]; // A4, E5, A5
    
    freqs.forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const timeStart = now + index * 0.06;
      
      osc.frequency.setValueAtTime(frequency, timeStart);
      gain.gain.setValueAtTime(0.1, timeStart);
      gain.gain.exponentialRampToValueAtTime(0.01, timeStart + 0.22);
      
      osc.start(timeStart);
      osc.stop(timeStart + 0.25);
    });
  } catch (e) {
    console.warn('Quest sound failed', e);
  }
};
