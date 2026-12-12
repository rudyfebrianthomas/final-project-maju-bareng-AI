import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fs = require('node:fs');
const genai = require('@google/genai');
const {
  DEFAULT_GEMINI_MODEL,
  FALLBACK_SYSTEM_INSTRUCTION,
  DEFAULT_FILE_PROMPTS,
} = require('../../src/constants/chat');
const {
  getSystemInstruction,
  getDefaultPromptForMimeType,
  buildChatParts,
  generateChatReply,
} = require('../../src/services/gemini');

describe('gemini service', () => {
  describe('getSystemInstruction', () => {
    it('loads SYSTEM_PROMPT.md when readable', () => {
      const prompt = getSystemInstruction();
      expect(prompt).toContain('Tech Career Buddy');
    });

    it('falls back to default system instruction when file read fails', () => {
      vi.spyOn(fs, 'readFileSync').mockImplementation(() => {
        throw new Error('ENOENT');
      });

      expect(getSystemInstruction()).toBe(FALLBACK_SYSTEM_INSTRUCTION);
    });
  });

  describe('getDefaultPromptForMimeType', () => {
    it('returns matching default prompts for pdf, audio, and images', () => {
      expect(getDefaultPromptForMimeType('application/pdf')).toBe(DEFAULT_FILE_PROMPTS.pdf);
      expect(getDefaultPromptForMimeType('audio/mp3')).toBe(DEFAULT_FILE_PROMPTS.audio);
      expect(getDefaultPromptForMimeType('image/jpeg')).toBe(DEFAULT_FILE_PROMPTS.image);
      expect(getDefaultPromptForMimeType(undefined)).toBe(DEFAULT_FILE_PROMPTS.image);
    });
  });

  describe('buildChatParts', () => {
    it('builds text-only parts', () => {
      expect(buildChatParts({ message: 'Tips interview backend?' })).toEqual([
        { text: 'Tips interview backend?' },
      ]);
    });

    it('encodes file inlineData and applies default prompt when message is empty', () => {
      const file = {
        mimetype: 'application/pdf',
        buffer: Buffer.from('pdf-bytes'),
      };

      expect(buildChatParts({ message: '', file })).toEqual([
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: Buffer.from('pdf-bytes').toString('base64'),
          },
        },
        { text: DEFAULT_FILE_PROMPTS.pdf },
      ]);
    });

    it('uses user message alongside uploaded file when both are provided', () => {
      const file = {
        mimetype: 'image/png',
        buffer: Buffer.from('img-bytes'),
      };

      expect(buildChatParts({ message: 'Review sertifikat ini', file })).toEqual([
        {
          inlineData: {
            mimeType: 'image/png',
            data: Buffer.from('img-bytes').toString('base64'),
          },
        },
        { text: 'Review sertifikat ini' },
      ]);
    });
  });

  describe('generateChatReply', () => {
    it('calls GoogleGenAI with configured model and returns response text', async () => {
      const generateContent = vi.fn().mockResolvedValue({ text: 'Roadmap Backend siap!' });
      vi.spyOn(genai, 'GoogleGenAI').mockImplementation(function MockGoogleGenAI() {
        this.models = { generateContent };
      });
      vi.stubEnv('GEMINI_API_KEY', 'test-key-configured');
      vi.stubEnv('GEMINI_MODEL', 'gemini-2.5-pro');

      const reply = await generateChatReply({ message: 'Halo mentor' });

      expect(reply).toBe('Roadmap Backend siap!');
      expect(generateContent).toHaveBeenCalledWith({
        model: 'gemini-2.5-pro',
        contents: [{ text: 'Halo mentor' }],
        config: {
          systemInstruction: expect.stringContaining('Tech Career Buddy'),
        },
      });
    });

    it('falls back to DEFAULT_GEMINI_MODEL when GEMINI_MODEL is unset', async () => {
      const generateContent = vi.fn().mockResolvedValue({ text: 'OK' });
      vi.spyOn(genai, 'GoogleGenAI').mockImplementation(function MockGoogleGenAI() {
        this.models = { generateContent };
      });
      vi.stubEnv('GEMINI_API_KEY', 'test-key-default-model');
      delete process.env.GEMINI_MODEL;

      await generateChatReply({ message: 'Ping' });

      expect(generateContent).toHaveBeenCalledWith(
        expect.objectContaining({ model: DEFAULT_GEMINI_MODEL })
      );
    });
  });
});
