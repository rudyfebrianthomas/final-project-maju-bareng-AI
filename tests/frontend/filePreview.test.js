// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFilePreviewController } from '../../public/js/components/filePreview.js';
import { CHAT_COPY, FILE_PREVIEW_BADGES } from '../../public/js/constants/chat.js';

function createPreviewElements() {
  document.body.innerHTML = `
    <div id="filePreview" style="display: none;">
      <img id="previewImg" src="" style="display: none;" />
      <span id="previewIcon" style="display: none;"></span>
      <span id="fileName"></span>
      <button id="cancelFileBtn" type="button">x</button>
    </div>
    <input id="fileInput" type="file" />
  `;

  return {
    fileInput: document.getElementById('fileInput'),
    filePreview: document.getElementById('filePreview'),
    previewImg: document.getElementById('previewImg'),
    previewIcon: document.getElementById('previewIcon'),
    fileName: document.getElementById('fileName'),
    cancelFileBtn: document.getElementById('cancelFileBtn'),
  };
}

function attachFile(input, file) {
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: file ? [file] : [],
  });
  input.dispatchEvent(new Event('change'));
}

describe('createFilePreviewController', () => {
  let els;

  beforeEach(() => {
    els = createPreviewElements();
    createFilePreviewController(els);
  });

  it('shows PDF icon badge and filename when a PDF is selected', () => {
    const pdf = new File(['pdf'], 'resume.pdf', { type: 'application/pdf' });
    attachFile(els.fileInput, pdf);

    expect(els.fileName.textContent).toBe('resume.pdf');
    expect(els.previewIcon.textContent).toBe(FILE_PREVIEW_BADGES.pdf);
    expect(els.previewIcon.style.display).toBe('inline-block');
    expect(els.previewImg.style.display).toBe('none');
    expect(els.filePreview.style.display).toBe('flex');
  });

  it('shows audio icon badge when an audio file is selected', () => {
    const audio = new File(['audio'], 'mock.mp3', { type: 'audio/mpeg' });
    attachFile(els.fileInput, audio);

    expect(els.previewIcon.textContent).toBe(FILE_PREVIEW_BADGES.audio);
    expect(els.filePreview.style.display).toBe('flex');
  });

  it('renders image preview via FileReader and resets on cancel click', () => {
    class MockFileReader {
      readAsDataURL() {
        this.onload({ target: { result: 'data:image/png;base64,abc' } });
      }
    }
    vi.stubGlobal('FileReader', MockFileReader);

    const img = new File(['png'], 'cert.png', { type: 'image/png' });
    attachFile(els.fileInput, img);

    expect(els.previewImg.src).toBe('data:image/png;base64,abc');
    expect(els.previewImg.style.display).toBe('block');
    expect(els.filePreview.style.display).toBe('flex');

    els.cancelFileBtn.click();

    expect(els.fileName.textContent).toBe('');
    expect(els.previewImg.style.display).toBe('none');
    expect(els.filePreview.style.display).toBe('none');
  });

  it('alerts and resets when an unsupported file type is chosen', () => {
    const alertMock = vi.fn();
    vi.stubGlobal('alert', alertMock);

    const txt = new File(['hi'], 'notes.txt', { type: 'text/plain' });
    attachFile(els.fileInput, txt);

    expect(alertMock).toHaveBeenCalledWith(CHAT_COPY.unsupportedFileAlert);
    expect(els.filePreview.style.display).toBe('none');
    expect(els.fileName.textContent).toBe('');
  });
});
