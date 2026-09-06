import { useRef } from 'react';
import {
  CORNER_DOT_STYLES,
  CORNER_SQUARE_STYLES,
  DOT_STYLES,
  type StyleState,
} from '@/lib/qr/style';
import { Checkbox, ColorField, Field, Group, Segmented, SliderField } from './ui';

export function StylePanel({
  style,
  onChange,
}: {
  style: StyleState;
  onChange: (patch: Partial<StyleState>) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoFile = (file: File | null) => {
    if (!file) {
      onChange({ logo: null });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        logo: reader.result as string,
        errorCorrection: 'H',
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <Group title="Appearance">
        <div className="flex gap-6">
          <ColorField
            label="Foreground"
            value={style.fgColor}
            onChange={(v) => onChange({ fgColor: v })}
          />
          <ColorField
            label="Background"
            value={style.bgColor}
            onChange={(v) => onChange({ bgColor: v })}
          />
        </div>
        <Checkbox
          label="Gradient fill"
          checked={style.useGradient}
          onChange={(v) => onChange({ useGradient: v })}
        />
        {style.useGradient && (
          <ColorField
            label="Gradient end color"
            value={style.gradientColor}
            onChange={(v) => onChange({ gradientColor: v })}
          />
        )}
      </Group>

      <Group title="Shape & logo">
        <Field label="Dot style">
          <Segmented
            options={DOT_STYLES}
            value={style.dotType}
            onChange={(v) => onChange({ dotType: v })}
          />
        </Field>
        <Field label="Corner square">
          <Segmented
            options={CORNER_SQUARE_STYLES}
            value={style.cornerSquareType}
            onChange={(v) => onChange({ cornerSquareType: v })}
          />
        </Field>
        <Field label="Corner dot">
          <Segmented
            options={CORNER_DOT_STYLES}
            value={style.cornerDotType}
            onChange={(v) => onChange({ cornerDotType: v })}
          />
        </Field>
        <Field label="Center logo">
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleLogoFile(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="border border-line px-3 py-1.5 text-sm text-ink-dim transition-colors hover:border-accent hover:text-ink"
            >
              {style.logo ? 'Replace image' : 'Upload image'}
            </button>
            {style.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={style.logo} alt="" className="h-8 w-8 border border-line object-contain" />
            )}
            {style.logo && (
              <button
                type="button"
                onClick={() => onChange({ logo: null })}
                className="text-sm text-ink-dim transition-colors hover:text-accent"
              >
                Remove
              </button>
            )}
          </div>
        </Field>
        {style.logo && (
          <SliderField
            label="Logo size"
            value={style.logoSize}
            min={0.1}
            max={0.4}
            step={0.02}
            display={`${Math.round(style.logoSize * 100)}%`}
            onChange={(v) => onChange({ logoSize: v })}
          />
        )}
      </Group>
    </>
  );
}
