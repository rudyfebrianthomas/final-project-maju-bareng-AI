import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const request = require('supertest');
const app = require('../../server');
const geminiService = require('../../src/services/gemini');
const { ERROR_MESSAGES, MAX_FILE_SIZE_BYTES } = require('../../src/constants/chat');

describe('HTTP routes', () => {
  it('GET / serves the HTML entry page', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('Tech Career Buddy');
  });

  it('POST /api/chat returns AI reply for text message', async () => {
    const spy = vi
      .spyOn(geminiService, 'generateChatReply')
      .mockResolvedValue('Mulai dari JavaScript dasar lalu Express.');

    const res = await request(app)
      .post('/api/chat')
      .field('message', 'Roadmap backend pemula?');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ reply: 'Mulai dari JavaScript dasar lalu Express.' });
    expect(spy).toHaveBeenCalledWith({
      message: 'Roadmap backend pemula?',
      file: undefined,
    });
  });

  it('POST /api/chat accepts supported file upload in "file" or "image" field', async () => {
    const spy = vi
      .spyOn(geminiService, 'generateChatReply')
      .mockResolvedValue('CV sudah rapi.');

    const pdfRes = await request(app)
      .post('/api/chat')
      .attach('file', Buffer.from('%PDF-1.4'), {
        filename: 'cv.pdf',
        contentType: 'application/pdf',
      });

    expect(pdfRes.status).toBe(200);
    expect(pdfRes.body).toEqual({ reply: 'CV sudah rapi.' });
    expect(spy.mock.calls[0][0].file.mimetype).toBe('application/pdf');

    const imageRes = await request(app)
      .post('/api/chat')
      .attach('image', Buffer.from('fake-png'), {
        filename: 'cert.png',
        contentType: 'image/png',
      });

    expect(imageRes.status).toBe(200);
    expect(spy.mock.calls[1][0].file.mimetype).toBe('image/png');
  });

  it('POST /api/chat returns 400 JSON when both message and file are missing', async () => {
    const spy = vi.spyOn(geminiService, 'generateChatReply');

    const res = await request(app).post('/api/chat').send({ message: '   ' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: ERROR_MESSAGES.emptyMessage });
    expect(spy).not.toHaveBeenCalled();
  });

  it('POST /api/chat returns 400 JSON for unsupported file types', async () => {
    const res = await request(app)
      .post('/api/chat')
      .attach('file', Buffer.from('plain text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: ERROR_MESSAGES.unsupportedFile });
  });

  it('POST /api/chat returns 400 JSON when file exceeds size limit', async () => {
    const oversizedBuffer = Buffer.alloc(MAX_FILE_SIZE_BYTES + 1);

    const res = await request(app)
      .post('/api/chat')
      .attach('file', oversizedBuffer, {
        filename: 'huge.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: ERROR_MESSAGES.fileTooLarge });
  });

  it('POST /api/chat returns 500 JSON when Gemini generation fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(geminiService, 'generateChatReply').mockRejectedValue(
      new Error('API key invalid')
    );

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Halo' });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: ERROR_MESSAGES.serverOrApiKey });
  });
});
