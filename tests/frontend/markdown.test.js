// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { formatMessageText } from '../../public/js/utils/markdown.js';

describe('formatMessageText', () => {
  it('returns empty string for falsy input', () => {
    expect(formatMessageText('')).toBe('');
    expect(formatMessageText(null)).toBe('');
  });

  it('escapes raw HTML and formats inline markdown when marked is unavailable', () => {
    const result = formatMessageText('**Bold** *Italic* `code` <script>x</script>\nLine 2');

    expect(result).toBe(
      '<strong>Bold</strong> <em>Italic</em> <code>code</code> &lt;script&gt;x&lt;/script&gt;<br>Line 2'
    );
  });

  it('delegates to global marked.parse when marked is available', () => {
    const setOptions = vi.fn();
    const parse = vi.fn().mockReturnValue('<p>Rendered</p>');
    vi.stubGlobal('marked', { setOptions, parse });

    const result = formatMessageText('Hello **world**');

    expect(setOptions).toHaveBeenCalledWith({ breaks: true, gfm: true });
    expect(parse).toHaveBeenCalledWith('Hello **world**');
    expect(result).toBe('<p>Rendered</p>');
  });
});
