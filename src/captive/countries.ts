export interface Country {
  code: string;
  dial: string;
  min: number; // Ülke kodu hariç en az / en çok hane
  max: number;
}

export const COUNTRIES: Country[] = [
  ['TR', '90', 10, 10], ['DE', '49', 7, 13], ['GB', '44', 9, 10], ['US', '1', 10, 10], ['RU', '7', 10, 10], ['NL', '31', 9, 9],
  ['FR', '33', 9, 9], ['IT', '39', 8, 11], ['ES', '34', 9, 9], ['AT', '43', 7, 13], ['BE', '32', 8, 9], ['CH', '41', 9, 9],
  ['SE', '46', 7, 10], ['NO', '47', 8, 8], ['DK', '45', 8, 8], ['PL', '48', 9, 9], ['CZ', '420', 9, 9], ['RO', '40', 9, 9],
  ['BG', '359', 8, 9], ['GR', '30', 10, 10], ['UA', '380', 9, 9], ['AZ', '994', 9, 9], ['GE', '995', 9, 9], ['KZ', '7', 10, 10],
  ['UZ', '998', 9, 9], ['TM', '993', 8, 8], ['SA', '966', 9, 9], ['AE', '971', 8, 9], ['QA', '974', 8, 8], ['KW', '965', 8, 8],
  ['IQ', '964', 9, 10], ['IR', '98', 10, 10], ['IL', '972', 8, 9], ['JO', '962', 8, 9], ['LB', '961', 7, 8], ['EG', '20', 9, 10],
  ['LY', '218', 8, 9], ['MA', '212', 9, 9], ['DZ', '213', 8, 9], ['CN', '86', 11, 11], ['JP', '81', 9, 10], ['KR', '82', 9, 10],
  ['IN', '91', 10, 10], ['PK', '92', 10, 10], ['ID', '62', 8, 12], ['BR', '55', 10, 11], ['CA', '1', 10, 10], ['AU', '61', 9, 9],
].map(([code, dial, min, max]) => ({ code, dial, min, max }) as Country);

export const findCountry = (code: string | undefined): Country => COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];

export function countryName(code: string, lang: string): string {
  return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;
}
