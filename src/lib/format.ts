const pluralRules = new Intl.PluralRules('en-US');
const numberFormatter = new Intl.NumberFormat('en-US');

export function pluralize(count: number, singular: string, plural: string): string {
  const form = pluralRules.select(count) === 'one' ? singular : plural;
  return `${formatNumber(count)} ${form}`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
