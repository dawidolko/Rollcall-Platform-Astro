/*
 * Shapes of the options the shared list controls take: the select menu and the segmented
 * choice in src/components/ui/.
 */
export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
  count?: number;
  tone?: string;
}

export interface SegmentOption {
  value: string;
  label: string;
  count?: number;
  kind?: 'yes' | 'no' | 'abstain' | 'absent';
}
