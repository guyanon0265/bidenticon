export type IdenticonRow =
  'ooooo' | 'ooxoo' | 'oxoxo' | 'oxxxo' | 'xooox' | 'xoxox' | 'xxoxx' | 'xxxxx';

export interface IdenticonGrid {
  /** Top-down rows of the 5×5 grid (`x` = fg, `o` = bg) */
  rows: [IdenticonRow, IdenticonRow, IdenticonRow, IdenticonRow, IdenticonRow];
  /** Hex color (`#RRGGBB` or `#RRGGBBAA`) */
  fg: string;
  /** Hex color (`#RRGGBB` or `#RRGGBBAA`) */
  bg: string;
}

export type IdenticonToken = string & { readonly __brand: 'IdenticonToken' };
