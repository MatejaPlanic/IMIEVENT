import { sr } from 'date-fns/locale';

const srLatn = { ...sr };

const latnMonthsShort = [
  'januar',
  'februar',
  'mart',
  'april',
  'maj',
  'jun',
  'jul',
  'avgust',
  'septembar',
  'oktobar',
  'novembar',
  'decembar',
];

const latnMonths = [
  'jan',
  'feb',
  'mar',
  'apr',
  'maj',
  'jun',
  'jul',
  'avg',
  'sep',
  'okt',
  'nov',
  'dec',
];

srLatn.localize.month = (n) => latnMonths[n];
srLatn.localize.month = (n) => latnMonthsShort[n];

export default srLatn;