import { Square, Volume2 } from 'lucide-react';
import type { Locale } from '@deepvocab/core/types';
import type { StageCopy } from '../shared/time-stage';

const COPY: StageCopy<{ listen: string; stop: string; retry: string }> = {
  en: { listen: 'Listen', stop: 'Stop', retry: 'Try again' },
  ru: { listen: 'Слушать', stop: 'Стоп', retry: 'Ещё раз' },
  zh: { listen: '听一听', stop: '停止', retry: '再试一次' },
  ja: { listen: '聴く', stop: '停止', retry: 'もう一度' },
  es: { listen: 'Escuchar', stop: 'Parar', retry: 'Reintentar' },
  ko: { listen: '듣기', stop: '정지', retry: '다시 시도' },
  fr: { listen: 'Écouter', stop: 'Arrêter', retry: 'Réessayer' },
  de: { listen: 'Anhören', stop: 'Stopp', retry: 'Noch einmal' },
};

export function ListenButton({
  locale,
  playing,
  failed,
  toggle,
}: {
  locale: Locale;
  playing: boolean;
  failed: boolean;
  toggle: () => Promise<void>;
}) {
  const copy = COPY[locale];
  return (
    <button type="button" className="dv-btn" data-primary onClick={() => void toggle()}>
      {playing ? <Square size={14} /> : <Volume2 size={17} />}
      {playing ? copy.stop : failed ? copy.retry : copy.listen}
    </button>
  );
}
