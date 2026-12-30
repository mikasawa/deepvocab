import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { channel, valuesAlong, type ValueRow } from './analysis';
import { COUNTERCHANGE } from './counterchange-scene';
import { PictureStage } from './picture-stage';
import { usePictureControl } from './use-picture';

const LOW = 1.5;
const HIGH = 21;
/** Closer in value than this and the tower sinks into its background. */
const LOST = 0.12;

/** The scene looks straight ahead with a raised horizon, so heights map linearly. */
const heightAt = (metres: number) => 0.5 - ((metres - 5.6) / 42 - 0.15) / 0.292 / 2;

const line = (rows: readonly ValueRow[], key: 'subject' | 'ground') =>
  rows.map((row) => `${(row[key] * 100).toFixed(1)},${(row.y * 100).toFixed(2)}`).join(' ');

const isLost = (row: ValueRow) => Math.abs(row.subject - row.ground) < LOST;

/** Neighbouring rows of the same kind; each stretch ends where the next begins. */
function stretches(rows: readonly ValueRow[]) {
  const found: { lost: boolean; rows: ValueRow[] }[] = [];
  for (const row of rows) {
    const last = found.at(-1);
    last?.rows.push(row);
    if (last?.lost !== isLost(row)) found.push({ lost: isLost(row), rows: [row] });
  }
  return found;
}

/** Value to the right, height as in the picture: tower against background. */
function Plot({ rows }: { rows: ValueRow[] }) {
  return (
    <div className="dv-pic-side">
      <svg viewBox="-9 0 118 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="dv-value-ramp" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#101114" />
            <stop offset="1" stopColor="#f4f3ef" />
          </linearGradient>
        </defs>
        <rect x="0" y="96" width="100" height="2.2" fill="url(#dv-value-ramp)" />
        {stretches(rows).map(({ lost, rows: part }) => (
          <polygon
            key={part[0]?.y}
            points={`${line(part, 'ground')} ${line([...part].reverse(), 'subject')}`}
            fill={lost ? 'var(--dv-accent)' : 'var(--dv-ink)'}
            fillOpacity={lost ? 0.9 : 0.1}
          />
        ))}
        <polyline
          points={line(rows, 'ground')}
          fill="none"
          stroke="var(--dv-secondary)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="2 4"
        />
        <polyline
          points={line(rows, 'subject')}
          fill="none"
          stroke="var(--dv-ink)"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

export function CounterchangeSpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: LOW, max: HIGH, step: 0.1, before: HIGH, after: 9.4 });
  const [rows, setRows] = useState<ValueRow[]>([]);
  const lost = rows.filter(isLost).length;
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-counterchange"
      source={COUNTERCHANGE}
      control={control}
      values={[control.value]}
      axis="y"
      handleAt={(value, aspect) => ({ x: 0.5 - 0.08 - 0.2 / aspect, y: heightAt(value) })}
      layout="plot"
      display={`${Math.max(0, control.value - 3).toFixed(0)} m`}
      reading={rows.length ? `${Math.round((lost / rows.length) * 100)} %` : ''}
      onProbe={(pixels, width, height) => {
        setRows(
          valuesAlong(
            channel(pixels, width, height, 0),
            channel(pixels, width, height, 1),
            Math.round(height / 24),
          ),
        );
      }}
      side={<Plot rows={rows} />}
    />
  );
}
