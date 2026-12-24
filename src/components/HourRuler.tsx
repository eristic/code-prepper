import { formatTime } from '../state/progress';

interface Props {
  limitMs: number;
  /** Where the playhead sits. Omit for a finished or example run. */
  elapsedMs?: number;
  /** Clock reading when each level passed. */
  splits: (number | null)[];
  size?: 'small' | 'medium' | 'large';
  /** Show the minute numbers under the track. */
  scale?: boolean;
}

/**
 * The hour as a ruler: a tick every five minutes, a flag where each level was
 * passed, and a playhead for the time used so far.
 */
export default function HourRuler({ limitMs, elapsedMs, splits, size = 'medium', scale = false }: Props) {
  const minutes = Math.round(limitMs / 60_000);
  const at = (ms: number) => `${Math.min(100, Math.max(0, (ms / limitMs) * 100))}%`;
  const ticks = Array.from({ length: Math.floor(minutes / 5) + 1 }, (_, i) => i * 5);
  const passed = splits.filter((s) => s != null).length;
  const over = elapsedMs != null && elapsedMs > limitMs;

  const label =
    (elapsedMs != null ? `${formatTime(elapsedMs)} used of ${minutes} minutes. ` : '') +
    (passed ? `${passed} of ${splits.length} levels passed.` : 'No levels passed yet.');

  return (
    <div className={`ruler ruler-${size}${over ? ' ruler-over' : ''}`} role="img" aria-label={label}>
      <div className="ruler-track">
        {elapsedMs != null && <div className="ruler-fill" style={{ width: at(elapsedMs) }} />}
        {ticks.map((m) => (
          <span key={m} className={m % 15 === 0 ? 'ruler-tick major' : 'ruler-tick'} style={{ left: at(m * 60_000) }} />
        ))}
        {splits.map((ms, i) =>
          ms == null ? null : (
            <span key={i} className="ruler-flag" style={{ left: at(ms) }} title={`Level ${i + 1} passed at ${formatTime(ms)}`}>
              <b>{i + 1}</b>
            </span>
          ),
        )}
        {elapsedMs != null && <span className="ruler-head" style={{ left: at(elapsedMs) }} />}
      </div>
      {scale && (
        <div className="ruler-scale" aria-hidden="true">
          {ticks
            .filter((m) => m % 15 === 0)
            .map((m) => (
              <span key={m} style={{ left: at(m * 60_000) }}>
                {m === minutes ? `${m} min` : m}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
