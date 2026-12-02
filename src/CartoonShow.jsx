import React, { useEffect, useMemo, useRef, useState } from 'react';
import './cartoon.css';
import RiggedPresenter, { warmRiggedCharacter } from './components/RiggedPresenter';
import { getEnvironment } from './engine/environments';
import {
  AUDIENCE_DURATION,
  ENTRANCE_DURATION,
  RETURN_DURATION,
  SPEECH_START,
  evaluateDirectorAt,
  resolveCharacterCollisions,
} from './engine/theatreDirector';
import { getQualityConfig, preloadSceneBundle } from './engine/assetPipeline';
import { buildSubtitleCues, buildVisemeTimeline, subtitleAtTime, visemeAtTime } from './engine/lipSync';
import { playWebSpeechFallback, synthesizeUzbekSpeech } from './engine/uzbekTts';
import { DEFAULT_VOICE_BY_CHARACTER } from './engine/virtualTeacherData';
import { presenters, venues } from './studioTheme';

const reactions = ['Qanday fikrdasiz?', 'Bu qismi tushunarlimi?', 'Birgalikda eslab qolamiz!'];

export function StageControls({
  duration,
  seconds,
  onDuration,
  paused,
  onPause,
  onPreview,
  voice,
  onVoice,
  theme,
  onTheme,
}) {
  return (
    <div className="cartoon-controls" aria-label="Multfilm rejimi">
      <label>
        <span>🎬 Multfilm</span>
        <select aria-label="Multfilm davomiyligi" value={duration} onChange={e => onDuration(Number(e.target.value))}>
          <option value={0}>Qo‘lda</option>
          <option value={90}>90 soniya</option>
          <option value={120}>120 soniya</option>
        </select>
      </label>
      <label>
        <select aria-label="Sahna qahramoni" value={theme.character} onChange={e => onTheme({ character: e.target.value })}>
          {presenters.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>
        <select aria-label="Sahna muhiti" value={theme.venue} onChange={e => onTheme({ venue: e.target.value })}>
          {venues.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </label>
      {duration > 0 && (
        <>
          <span className="cartoon-countdown" aria-label="Qolgan vaqt">{Math.max(0, duration - seconds)} s</span>
          <button type="button" onClick={onPause}>{paused ? 'Davom etish' : 'Pauza'}</button>
          <button type="button" aria-pressed={voice} onClick={onVoice}>{voice ? 'Ovoz yoqilgan' : 'Ovoz o‘chiq'}</button>
          {onPreview && <button type="button" onClick={onPreview}>Keyingi sahna</button>}
        </>
      )}
    </div>
  );
}

export default function CartoonShow({
  mode = 'entrance',
  variation = 0,
  sound = true,
  paused = false,
  slide,
  slideIndex = 0,
  theme,
  transitioning = false,
  quality = 'high',
  coPresenters = [],
  teacherConfig = null,
  onComplete,
  onSkip,
  onTogglePause,
  onReplay,
  children,
}) {
  const [time, setTime] = useState(0);
  const [internalPaused, setInternalPaused] = useState(false);
  const [viseme, setViseme] = useState(0);
  const [subtitle, setSubtitle] = useState('');
  const [ttsStatus, setTtsStatus] = useState(null);
  const [narrationSeconds, setNarrationSeconds] = useState(0);
  const played = useRef(false);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const visemeTimelineRef = useRef([]);
  const subtitleCuesRef = useRef([]);
  const speechStartedRef = useRef(false);
  const stopWebSpeechRef = useRef(null);

  const isPaused = paused || internalPaused;
  const env = getEnvironment(theme.venue);
  const qConfig = getQualityConfig(quality);
  const duration = mode === 'entrance' ? Math.max(ENTRANCE_DURATION, SPEECH_START + narrationSeconds) : mode === 'return' ? RETURN_DURATION : AUDIENCE_DURATION;

  useEffect(() => {
    preloadSceneBundle([
      env.backdrop,
      env.audienceSprite,
      '/assets/cartoon-stairs.webp',
      '/assets/cartoon-desk.webp',
      '/assets/cartoon-chair.webp',
      '/assets/cartoon-lamp.webp',
      '/assets/curtain-panel.webp',
    ]);
    warmRiggedCharacter(theme.character).catch(() => {});
    coPresenters.forEach(c => warmRiggedCharacter(c.character).catch(() => {}));
  }, [env.backdrop, env.audienceSprite, theme.character, coPresenters]);

  // 60 FPS delta-time animation loop (with 30 FPS throttle on Low quality)
  useEffect(() => {
    if (isPaused || transitioning) return;
    let raf = 0;
    let last = performance.now();
    let lastTick = 0;
    const minStep = 1000 / qConfig.targetFps;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      if (now - lastTick < minStep * 0.85) return;
      lastTick = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      setTime(t => Math.min(duration, t + dt));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, isPaused, transitioning, qConfig.targetFps]);

  useEffect(() => {
    if (mode !== 'switch' && time >= duration && !played.current) {
      played.current = true;
      onComplete?.();
    }
  }, [duration, mode, time, onComplete]);

  const director = useMemo(
    () => evaluateDirectorAt(time, theme.venue, mode, variation),
    [time, theme.venue, mode, variation]
  );

  // Trigger real Uzbek Neural TTS narration when character reaches stage center (step 14)
  useEffect(() => {
    if (mode !== 'entrance' || !director.speaking || !sound || speechStartedRef.current) return;
    speechStartedRef.current = true;
    const scriptText = teacherConfig?.narrationScript || slide?.note || slide?.lead || 'Tushunarli bo‘ldimi? Keling davom etamiz!';
    const voiceId = teacherConfig?.voiceId || DEFAULT_VOICE_BY_CHARACTER[theme.character] || 'uz-UZ-MadinaNeural';

    let alive = true;
    synthesizeUzbekSpeech({
      text: scriptText,
      voiceId,
      rate: teacherConfig?.rate ?? 1,
      pitch: teacherConfig?.pitch ?? 0,
      slideIndex,
    }).then((res) => {
      if (!alive) return;
      setNarrationSeconds(Math.min(180, (res.durationMs || 0) / 1000 / (teacherConfig?.rate ?? 1)) + .3);
      if (res.browserSpeech) {
        visemeTimelineRef.current = buildVisemeTimeline([], res.text, res.durationMs);
        subtitleCuesRef.current = buildSubtitleCues(scriptText, [], res.durationMs);
        stopWebSpeechRef.current = playWebSpeechFallback({
          text: res.text,
          voice: res.voice,
          rate: res.rate,
          onEnd: () => setViseme(0),
        });
        return;
      }
      visemeTimelineRef.current = buildVisemeTimeline(res.words, scriptText, res.durationMs);
      subtitleCuesRef.current = buildSubtitleCues(scriptText, res.words, res.durationMs);
      const audio = audioRef.current;
      if (audio) {
        audio.src = res.audioUrl;
        audio.playbackRate = teacherConfig?.rate ?? 1;
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    }).catch((err) => {
      if (!alive) return;
      setTtsStatus(err.message);
      // Fallback to bundled Uzbek sample audio while keeping honest status
      const audio = audioRef.current;
      if (audio) {
        audio.src = (theme.character === 'Aziz' || theme.character === 'Jasur')
          ? '/assets/studio-boy-voice.mp3'
          : '/assets/cartoon-girl-voice.mp3';
        audio.play().catch(() => {});
      }
    });

    return () => { alive = false; };
  }, [mode, director.speaking, sound, teacherConfig, slide, slideIndex, theme.character]);

  // Sync audio pause/resume & live viseme + subtitle tracking
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPaused || transitioning || !sound) {
      audio.pause();
      setViseme(0);
    } else if (director.speaking && sound && audio.src && audio.paused && !audio.ended) {
      audio.play().catch(() => {});
    }
  }, [isPaused, transitioning, director.speaking, sound]);

  useEffect(() => {
    if (!director.speaking || isPaused) {
      setViseme(0);
      if (mode === 'audience' && time > 1.1) {
        setSubtitle(reactions[variation % reactions.length]);
      } else if (!director.speaking) {
        setSubtitle('');
      }
      return;
    }
    const audio = audioRef.current;
    const audioMs = audio && !audio.paused ? audio.currentTime * 1000 : (time - SPEECH_START) * 1000;
    let amp = 0;
    if (analyserRef.current) {
      const buf = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += Math.abs(buf[i] - 128);
      amp = sum / (buf.length * 42);
    }
    const v = audio?.ended ? 0 : visemeAtTime(visemeTimelineRef.current, audioMs, amp);
    setViseme(v);
    const sub = subtitleAtTime(subtitleCuesRef.current, audioMs);
    if (sub) setSubtitle(sub);
  }, [time, director.speaking, isPaused, mode, variation]);

  useEffect(() => {
    return () => {
      stopWebSpeechRef.current?.();
      try { audioCtxRef.current?.close(); } catch {}
    };
  }, []);

  const actors = useMemo(() => {
    const list = [{
      id: 'primary',
      character: theme.character,
      x: director.x,
      y: director.y,
      facing: director.facing,
      action: director.action,
      expression: director.expression,
      speaking: director.speaking && !isPaused,
      viseme,
      actionTime: director.actionTime,
      actionDuration: director.actionDuration,
      motionCycle: director.motionCycle,
    }];
    coPresenters.filter(c => c.character !== theme.character).forEach((c, idx) => {
      const sideX = idx % 2 === 0 ? 44 : 76;
      list.push({
        id: c.id || c.character,
        character: c.character,
        x: sideX,
        y: env.stairs.stageY,
        facing: sideX < director.x ? 1 : -1,
        action: director.applause ? 'clap' : director.speaking ? 'listening' : 'idle',
        expression: 'smile',
        speaking: false,
        viseme: 0,
      });
    });
    return resolveCharacterCollisions(list, 11);
  }, [theme.character, director, isPaused, viseme, coPresenters, env.stairs.stageY]);

  const lockedCamera = transitioning || mode === 'switch';
  const replayShow = () => {
    played.current = false;
    speechStartedRef.current = false;
    setTime(0);
    setNarrationSeconds(0);
    setInternalPaused(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    onReplay?.();
  };

  return (
    <div
      className={`cartoon-show cartoon-${mode}`}
      data-shot={director.shot}
      data-action={director.action}
      data-venue={theme.venue}
      style={{ '--stage-light': director.lightLevel }}
    >
      <div
        className="cartoon-camera"
        style={{
          '--camera-x': (lockedCamera ? 0 : director.cameraX) + '%',
          '--camera-y': (lockedCamera ? 0 : director.cameraY) + '%',
          '--camera-scale': lockedCamera ? 1 : director.cameraScale,
          '--camera-angle': (lockedCamera ? 0 : director.cameraAngle) + 'deg',
          '--focus-x': director.x + '%',
          '--focus-y': (director.y - 10) + '%',
        }}
      >
        <div className="cartoon-set" style={{ backgroundImage: `url('${env.backdrop}')` }} />
        <div
          className="cartoon-stage-lighting"
          style={{
            opacity: director.lightLevel,
            background: `radial-gradient(circle at ${env.lighting.spotX} ${env.lighting.spotY}, ${env.lighting.spotColor}, transparent 60%)`,
          }}
        />
        {env.stairs.hasStairs && (
          <div
            className="cartoon-stairs"
            style={{
              left: env.stairs.styleLeft,
              top: env.stairs.styleTop,
              width: env.stairs.styleWidth,
              height: env.stairs.styleHeight,
            }}
            aria-hidden="true"
          />
        )}
        {env.furniture.showDesk && <div className="cartoon-furniture cartoon-desk" aria-hidden="true" />}
        {env.furniture.showLamp && <div className="cartoon-furniture cartoon-lamp" aria-hidden="true" />}
        {env.furniture.showChair && <div className="cartoon-furniture cartoon-chair" aria-hidden="true" />}

        <div className="cartoon-projection" style={env.projection} aria-hidden="true">
          <strong>{slide?.title}</strong>
        </div>

        {/* Proscenium frame keeps curtains strictly inside stage boundaries */}
        <div
          className="cartoon-proscenium"
          style={{
            ...env.proscenium,
            filter: env.curtainHue !== 'none' ? env.curtainHue : undefined,
          }}
        >
          {!transitioning && React.isValidElement(children)
            ? React.cloneElement(children, { externalTravel: director.curtainTravel })
            : children}
        </div>

        {!transitioning && (
          <svg className="cartoon-live-rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={director.shot === 'parda'
              ? `M ${env.ropeX} 11 Q ${env.ropeX} 30 ${director.x + 2} ${director.y - 17} l -1 4`
              : `M ${env.ropeX} 11 L ${env.ropeX} 48`}
              fill="none" stroke="#ffdc8a" strokeWidth=".22" />
          </svg>
        )}

        {mode !== 'audience' && !lockedCamera && actors.map((actor) => (
          <div
            key={actor.id}
            className="cartoon-actor"
            aria-hidden="true"
            style={{ left: actor.x + '%', top: actor.y + '%' }}
          >
            <RiggedPresenter
              character={actor.character}
              action={actor.action}
              expression={actor.expression}
              viseme={actor.viseme}
              speaking={actor.speaking}
              paused={isPaused || transitioning}
              elapsedOverride={actor.actionTime ?? null}
              duration={actor.actionDuration ?? 1}
              motionCycle={actor.motionCycle ?? null}
              facing={actor.facing}
              quality={quality}
            />
          </div>
        ))}

        <div className={`cartoon-audience ${director.applause ? 'is-applauding' : ''}`} aria-hidden="true">
          {Array.from({ length: env.audienceCount }, (_, i) => (
            <i
              key={i}
              style={{
                backgroundImage: `url('${env.audienceSprite}')`,
                '--seat-x': (i % 4 * 100 / 3) + '%',
                '--sway': director.applause ? (i % 2 ? '-7deg' : '7deg') : i % 3 === variation % 3 ? '5deg' : (i % 2 ? '-2deg' : '2deg'),
                '--beat': (director.applause ? 0.45 : 2.15 + (i % 4) * 0.37) + 's',
                '--delay': (-i * 0.34) + 's',
              }}
            />
          ))}
        </div>
      </div>

      <audio
        ref={audioRef}
        preload="auto"
        onEnded={() => setViseme(0)}
      />

      {subtitle && <p className="cartoon-caption" aria-live="polite">{subtitle}</p>}
      {ttsStatus && <p className="cartoon-tts-warn" role="status">{ttsStatus}</p>}

      {!transitioning && (
        <div className="cartoon-director-hud">
          <span className="director-step-pill">{director.stepLabel}</span>
          <button type="button" onClick={() => { setInternalPaused(p => !p); onTogglePause?.(); }}>
            {isPaused ? 'Davom' : 'Pauza'}
          </button>
          <button type="button" onClick={replayShow}>Qayta</button>
          <button type="button" onClick={onSkip}>O‘tkazish</button>
        </div>
      )}
    </div>
  );
}
