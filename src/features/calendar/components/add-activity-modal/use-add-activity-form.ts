import { useEffect, useState } from 'react';

import {
  eventDurationMs,
  isEventKind,
  type EventKind,
  type ProDetails,
} from '@/lib/activity-store';

import { normalizeEventTitle, type Translate } from '../../helpers';
import { type SettlingMethod } from '../../pro-details';
import {
  buildProDetails,
  buildTimeRange,
  initialTimeInputs,
  parsePositiveVolume,
  startOfLocalDay,
} from './helpers';
import { type AddActivityFormValues, type AddActivityModalProps } from './types';

const EMPTY_FORM: AddActivityFormValues = {
  title: '',
  startInput: '09:00',
  endInput: '09:30',
  startDayMs: 0,
  endDayMs: 0,
  sleepPlace: 'crib',
  feedingMode: 'breast',
  breastSide: 'left',
  bottleContent: 'formula',
  volume: '',
  settlingMethods: [],
};

export function useAddActivityForm(
  props: Pick<AddActivityModalProps, 'visible' | 'kind' | 'day' | 'proActive' | 'onClose' | 'onSave'>,
  t: Translate,
) {
  const [form, setForm] = useState<AddActivityFormValues>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!props.visible) return;
    const inputs = initialTimeInputs(props.day);
    const dayMs = startOfLocalDay(props.day.getTime());
    setForm({ ...EMPTY_FORM, ...inputs, startDayMs: dayMs, endDayMs: dayMs });
    setError('');
    setSaving(false);
  }, [props.day, props.visible]);

  // Only one-tap events get a fixed length; a night waking is entered with its end.
  const eventKind = isEventKind(props.kind);
  const parsedVolume = parsePositiveVolume(form.volume);
  const bottleVolume =
    props.kind === 'feeding' && form.feedingMode === 'bottle' ? parsedVolume : undefined;

  const setField = <Key extends keyof AddActivityFormValues>(
    key: Key,
    value: AddActivityFormValues[Key],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const setTimeField = <Key extends 'startInput' | 'endInput' | 'startDayMs' | 'endDayMs'>(
    key: Key,
    value: AddActivityFormValues[Key],
  ) => {
    setField(key, value);
    setError('');
  };

  const setTitle = (value: string) => {
    setField('title', value);
    setError('');
  };

  const toggleSettlingMethod = (method: SettlingMethod) => {
    const selected = form.settlingMethods.includes(method);
    const settlingMethods = selected
      ? form.settlingMethods.filter((item) => item !== method)
      : [...form.settlingMethods, method];
    setField('settlingMethods', settlingMethods);
  };

  const submit = async () => {
    const duration = eventKind ? eventDurationMs(props.kind as EventKind) : 0;
    const result = buildTimeRange({
      startInput: form.startInput,
      endInput: form.endInput,
      startDayMs: form.startDayMs,
      endDayMs: form.endDayMs,
      eventKind,
      eventDurationMs: duration,
    });
    if (!result.range) {
      setError(t(result.error === 'format' ? 'editor.errTimeFormat' : 'editor.errEndAfterStart'));
      return;
    }

    const title = props.kind === 'custom' ? normalizeEventTitle(form.title) : undefined;
    if (props.kind === 'custom' && !title) {
      setError(t('editor.errTitleRequired'));
      return;
    }

    const details = buildProDetails({
      proActive: props.proActive,
      kind: props.kind,
      eventKind,
      settlingMethods: form.settlingMethods,
      sleepPlace: form.sleepPlace,
      feedingMode: form.feedingMode,
      breastSide: form.breastSide,
      bottleContent: form.bottleContent,
      bottleVolume,
    }) as ProDetails | undefined;

    setSaving(true);
    try {
      await props.onSave(
        props.kind,
        result.range.start,
        result.range.end,
        details,
        bottleVolume,
        title,
      );
      props.onClose();
    } finally {
      setSaving(false);
    }
  };

  return {
    form,
    error,
    saving,
    eventKind,
    setField,
    setTimeField,
    setTitle,
    toggleSettlingMethod,
    submit,
  };
}
