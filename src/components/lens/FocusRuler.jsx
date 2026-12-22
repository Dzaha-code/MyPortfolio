import { useCallback, useRef, useState } from 'react';
import { nearestStop, snapFocus } from '../../utils/optics';
import { telescope } from '../../data/portfolio';

const MINOR_TICKS = 56;

/**
 * Tactile horizontal focuser: pointer drag (mouse/touch), keyboard arrows,
 * labelled snap stops, and an ∞ lock indicator. Wheel handling lives in LensGate.
 */
export default function FocusRuler({ value, onChange, locked, labels }) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback(
    (clientX) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const raw = (clientX - rect.left) / rect.width;
      onChange(snapFocus(raw));
    },
    [onChange]
  );

  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    draggingRef.current = true;
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
    updateFromClientX(event.clientX);
  };

  const onPointerMove = (event) => {
    if (!draggingRef.current) return;
    updateFromClientX(event.clientX);
  };

  const endDrag = (event) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  };

  const onKeyDown = (event) => {
    let next = null;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = value + 0.04;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = value - 0.04;
        break;
      case 'PageUp':
        next = value + 0.12;
        break;
      case 'PageDown':
        next = value - 0.12;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    onChange(snapFocus(next));
  };

  const stop = nearestStop(value);
  const valueText = locked ? labels.infinity : `${stop.label} ${labels.meter}`;
  const activeStop = telescope.focusStops.find((item) => item.at === value) || null;

  return (
    <div className={`focuser ${locked ? 'is-locked' : ''} ${dragging ? 'is-dragging' : ''}`}>
      <div className="focuser__head mono">
        <span className="focuser__caption">{labels.focusLabel}</span>
        <span className="focuser__readout">
          {locked ? labels.lockedTag : null}
          <strong>{locked ? labels.infinity : `${stop.label} ${labels.meter}`}</strong>
        </span>
      </div>

      <div
        ref={trackRef}
        className="focuser__ruler"
        role="slider"
        tabIndex={0}
        data-autofocus
        aria-label={labels.rulerAria}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={valueText}
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <span className="focuser__rail" aria-hidden="true" />
        <span
          className="focuser__fill"
          aria-hidden="true"
          style={{ width: `${value * 100}%` }}
        />

        <span className="focuser__ticks" aria-hidden="true">
          {Array.from({ length: MINOR_TICKS + 1 }, (_, index) => {
            const at = index / MINOR_TICKS;
            const major = telescope.focusStops.some(
              (item) => Math.abs(item.at - at) < 0.009
            );
            return (
              <span
                key={index}
                className={`focuser__tick ${major ? 'is-major' : ''}`}
                style={{ left: `${at * 100}%` }}
              />
            );
          })}
        </span>

        <span
          className="focuser__thumb"
          aria-hidden="true"
          style={{ left: `${value * 100}%` }}
        >
          <span className="focuser__thumb-mark" />
        </span>
      </div>

      <div className="focuser__labels mono" role="group" aria-label={labels.focusLabel}>
        {telescope.focusStops.map((item, index) => (
          <button
            key={item.label}
            type="button"
            className={`focuser__label ${activeStop && activeStop.label === item.label ? 'is-active' : ''} ${
              index === 0 ? 'is-first' : ''
            } ${index === telescope.focusStops.length - 1 ? 'is-last' : ''}`}
            style={{ left: `${item.at * 100}%` }}
            aria-pressed={activeStop && activeStop.label === item.label}
            onClick={() => onChange(item.at)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
