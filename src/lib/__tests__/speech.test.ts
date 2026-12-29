import { describe, it, expect } from 'vitest';
import { resolveSpeechLocale, formatSpeechError } from '../speech';

describe('speech utilities', () => {
  describe('resolveSpeechLocale', () => {
    it('maps supported app locales to BCP-47 speech tags', () => {
      expect(resolveSpeechLocale('en')).toBe('en-US');
      expect(resolveSpeechLocale('nl')).toBe('nl-NL');
      expect(resolveSpeechLocale('fr')).toBe('fr-FR');
      expect(resolveSpeechLocale('es')).toBe('es-ES');
      expect(resolveSpeechLocale('sw')).toBe('sw-KE');
      expect(resolveSpeechLocale('ha')).toBe('ha-NG');
      expect(resolveSpeechLocale('tw')).toBe('ak-GH');
    });

    it('preserves explicit BCP-47 tags and falls back to en-US', () => {
      expect(resolveSpeechLocale('en-GB')).toBe('en-GB');
      expect(resolveSpeechLocale('fr-CA')).toBe('fr-CA');
      expect(resolveSpeechLocale(undefined)).toBe('en-US');
      expect(resolveSpeechLocale('xx')).toBe('en-US');
    });
  });

  describe('formatSpeechError', () => {
    it('returns actionable messages for common mic errors', () => {
      expect(formatSpeechError('not-allowed')).toContain('Microphone access denied');
      expect(formatSpeechError('service-not-allowed')).toContain('Microphone access denied');
      expect(formatSpeechError('audio-capture')).toContain('No microphone detected');
      expect(formatSpeechError('network')).toContain('connection');
      expect(formatSpeechError('language-not-supported')).toContain('language');
    });

    it('ignores benign no-speech and aborted events', () => {
      expect(formatSpeechError('no-speech')).toBe('');
      expect(formatSpeechError('aborted')).toBe('');
    });

    it('provides a friendly fallback for unknown codes', () => {
      expect(formatSpeechError('something-unexpected')).toContain('try again');
    });
  });
});
