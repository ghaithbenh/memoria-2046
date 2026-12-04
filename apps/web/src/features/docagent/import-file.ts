// Usage: const text = await readDocument(file);
//
// Turns an imported file into plain text, in the browser: nothing is uploaded
// until the visitor runs the agents.

export const ACCEPTED_FILES = '.txt,.md,.markdown,.json,.html,.htm,.docx';
export const MAX_FILE_BYTES = 2 * 1024 * 1024;

export class ImportError extends Error {
  constructor(readonly reason: 'type' | 'size' | 'empty' | 'broken') {
    super(reason);
  }
}

/** The museum's own exhibit JSON becomes a sheet with header lines. */
function fromExhibitJson(raw: string): string | null {
  try {
    const data = JSON.parse(raw) as unknown;
    const item = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | undefined;
    if (!item || typeof item !== 'object' || typeof item.title !== 'string') return null;
    const line = (label: string, value: unknown) =>
      value === undefined || value === ''
        ? null
        : `${label}: ${Array.isArray(value) ? value.join(', ') : String(value)}`;
    return [
      line('Title', item.title),
      line('Year', item.year),
      line('Room', item.roomSlug),
      line('Tags', item.tags),
      line('Summary', item.summary),
      line('Impact', item.impact),
      line('Image', item.imageAlt),
      '',
      typeof item.story === 'string' ? item.story : '',
    ]
      .filter((entry): entry is string => entry !== null)
      .join('\n');
  } catch {
    return null;
  }
}

function fromHtml(raw: string): string {
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  doc.querySelectorAll('script, style, noscript').forEach((node) => node.remove());
  const blocks = [...doc.body.querySelectorAll('h1, h2, h3, h4, p, li, blockquote')];
  const text = blocks.length
    ? blocks
        .map((node) => node.textContent?.trim() ?? '')
        .filter(Boolean)
        .join('\n\n')
    : (doc.body.textContent ?? '');
  return text.trim();
}

/** Reads word/document.xml out of the .docx zip (central directory → local entry). */
async function fromDocx(buffer: ArrayBuffer): Promise<string> {
  const view = new DataView(buffer);
  let end = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65_557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new ImportError('broken');

  const entries = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  for (let n = 0; n < entries; n++) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const size = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const local = view.getUint32(offset + 42, true);
    const name = decoder.decode(new Uint8Array(buffer, offset + 46, nameLength));
    offset += 46 + nameLength + extraLength + commentLength;
    if (name !== 'word/document.xml') continue;

    const dataStart =
      local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const data = new Uint8Array(buffer, dataStart, size);
    let xml: string;
    if (method === 0) xml = decoder.decode(data);
    else if (method === 8) {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      xml = await new Response(stream).text();
    } else throw new ImportError('broken');

    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    return [...doc.getElementsByTagNameNS(W, 'p')]
      .map((paragraph) =>
        [...paragraph.getElementsByTagNameNS(W, 't')].map((run) => run.textContent ?? '').join(''),
      )
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  throw new ImportError('broken');
}

export async function readDocument(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) throw new ImportError('size');
  const name = file.name.toLowerCase();
  let text: string;

  if (name.endsWith('.docx')) text = await fromDocx(await file.arrayBuffer());
  else if (/\.(txt|md|markdown)$/.test(name) || file.type.startsWith('text/plain'))
    text = await file.text();
  else if (name.endsWith('.json')) {
    const raw = await file.text();
    text = fromExhibitJson(raw) ?? raw;
  } else if (/\.html?$/.test(name)) text = fromHtml(await file.text());
  else throw new ImportError('type');

  text = text.replace(/\r\n?/g, '\n').trim();
  if (!text) throw new ImportError('empty');
  return text;
}
