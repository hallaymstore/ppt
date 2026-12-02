import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import RiggedPresenter from './RiggedPresenter';
import { synthesizeUzbekSpeech, playWebSpeechFallback } from '../engine/uzbekTts';

export default function ClassroomQuizOverlay({
  question,
  character = 'Laylo',
  voiceId = 'uz-UZ-MadinaNeural',
  score = 0,
  onScoreChange,
  onClose,
  quality = 'high',
}) {
  const [selected, setSelected] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [speaking, setSpeaking] = useState(false);

  if (!question) return null;
  const isCorrect = selected !== null && selected === question.correctIndex;

  async function speakFeedback(text) {
    setSpeaking(true);
    try {
      const res = await synthesizeUzbekSpeech({ text, voiceId, rate: 1, pitch: 0 });
      if (res.browserSpeech) {
        playWebSpeechFallback({ text: res.text, voice: res.voice, onEnd: () => setSpeaking(false) });
      } else {
        const audio = new Audio(res.audioUrl);
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play().catch(() => setSpeaking(false));
      }
    } catch {
      setSpeaking(false);
    }
  }

  function handleAnswer(idx) {
    if (isCorrect) return;
    setSelected(idx);
    setAttempts(a => a + 1);
    if (idx === question.correctIndex) {
      onScoreChange?.(score + 10);
      const msg = question.correctFeedback || 'Juda yaxshi, to‘g‘ri javob!';
      setFeedback(msg);
      speakFeedback(msg);
    } else {
      const msg = question.wrongFeedback || 'Xotirjam qayta o‘ylab ko‘ring.';
      setFeedback(msg);
      speakFeedback(msg);
    }
  }

  function retry() {
    setSelected(null);
    setFeedback('');
  }

  const action = selected === null ? 'explain' : isCorrect ? 'clap' : 'thinking';
  const expression = selected === null ? 'smile' : isCorrect ? 'happy' : 'thinking';

  return (
    <div className="studio-modal-backdrop" onClick={onClose}>
      <section className="classroom-modal" role="dialog" aria-modal="true" aria-label="Jonli interaktiv dars savoli" onClick={e => e.stopPropagation()}>
        <header className="classroom-head">
          <div className="classroom-score"><Award size={18} /> Ball: <b>{score}</b></div>
          <h3>JONLI INTERAKTIV SAVOL-JAVOB</h3>
          <button type="button" onClick={onClose} aria-label="Yopish"><X size={18} /></button>
        </header>

        <div className="classroom-body">
          <div className="classroom-actor-box">
            <RiggedPresenter
              character={character}
              action={action}
              expression={expression}
              speaking={speaking}
              viseme={speaking ? 2 : isCorrect ? 1 : 0}
              quality={quality}
            />
            {isCorrect && (
              <div className="classroom-reward">
                <Sparkles size={20} /> +10 BALL!
              </div>
            )}
          </div>

          <div className="classroom-qa">
            <p className="classroom-prompt">{question.prompt}</p>
            <div className="classroom-options">
              {question.options.map((opt, idx) => {
                const stateCls = selected === idx
                  ? (idx === question.correctIndex ? 'is-correct' : 'is-wrong')
                  : '';
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`classroom-opt ${stateCls}`}
                    onClick={() => handleAnswer(idx)}
                  >
                    <span>{String.fromCharCode(65 + idx)}</span>
                    <b>{opt}</b>
                    {selected !== null && idx === question.correctIndex && isCorrect && <CheckCircle2 size={18} />}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className={`classroom-feedback ${isCorrect ? 'is-good' : 'is-warn'}`}>
                <p>{feedback}</p>
                {!isCorrect && attempts > 0 && (
                  <button type="button" onClick={retry}>
                    <RotateCcw size={14} /> Qayta urinish
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
