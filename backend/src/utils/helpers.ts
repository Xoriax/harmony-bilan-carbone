import { randomBytes } from 'crypto';

export const generateShareLink = (): string => {
  return randomBytes(32).toString('hex');
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatCO2e = (value: number): string => {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} tCO₂e`;
  }
  return `${value.toFixed(2)} kgCO₂e`;
};

export const sanitizeString = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};