import welcome from './audio/welcome.mp3?inline';
import directions from './audio/directions.mp3?inline';
import schedule from './audio/schedule.mp3?inline';
import cafe from './audio/cafe.mp3?inline';
import type { CurriculumUnit } from './contract';

const clips = { welcome, directions, schedule, cafe };

export function AudioExercise({ audio }: { audio: NonNullable<CurriculumUnit['audio']> }) {
  return <div className="curriculum-audio">
    <audio controls preload="none" src={clips[audio.clip]} aria-label="Diálogo em inglês" />
    <details className="interface-disclosure">
      <summary>Transcrição (alternativa ao áudio)</summary>
      <p lang="en">{audio.transcript}</p>
    </details>
  </div>;
}
