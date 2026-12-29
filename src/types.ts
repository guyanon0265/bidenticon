export type IdenticonRow =
  'ooooo' | 'ooxoo' | 'oxoxo' | 'oxxxo' | 'xooox' | 'xoxox' | 'xxoxx' | 'xxxxx';

export interface IdenticonGrid {
  rows: [IdenticonRow, IdenticonRow, IdenticonRow, IdenticonRow, IdenticonRow];
  fg: string;
  bg: string;
}

export type IdenticonToken = string & { readonly __brand: 'IdenticonToken' };
