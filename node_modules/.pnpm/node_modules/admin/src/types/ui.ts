export type Tone =
    | 'brand'
    | 'sky'
    | 'amber'
    | 'violet'
    | 'rose'
    | 'slate';

export type BadgeTone =
    | 'success'
    | 'danger'
    | 'info'
    | 'violet'
    | 'warning'
    | 'neutral';

export interface SelectOption {
    label: string;
    value: string | number | boolean | null;
    disabled?: boolean;
}
