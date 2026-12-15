import { extractText, getDocumentProxy } from "unpdf";
import { UserError } from "./errors";

const MAX_CHARS = 15_000;

export async function readResume(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  let text: string;
  try {
    if (name.endsWith(".pdf")) {
      const pdf = await getDocumentProxy(bytes);
      text = (await extractText(pdf, { mergePages: true })).text;
    } else if (name.endsWith(".docx")) {
      // The standalone build embeds Mammoth's CommonJS dependencies, including
      // underscore. Load it only for DOCX so other routes can start independently.
      const { default: mammoth } = await import("mammoth/mammoth.browser.min.js");
      text = (await mammoth.extractRawText({ arrayBuffer: bytes.buffer })).value;
    } else if (name.endsWith(".txt") || name.endsWith(".md")) {
      text = new TextDecoder().decode(bytes);
    } else {
      throw new UserError("Unsupported file type. Upload a PDF, DOCX, TXT or MD file.");
    }
  } catch (error) {
    if (error instanceof UserError) throw error;
    throw new UserError("Couldn't open that file. Try exporting it again, or paste the text instead.");
  }

  if (!text.trim()) {
    throw new UserError("No text found in that file (is it a scanned image?). Paste the text instead.");
  }
  return text;
}

/** Strips contact details before anything leaves the server. */
export function redact(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "[link]")
    .replace(/\b(?:linkedin\.com|github\.com)\/\S+/gi, "[link]")
    // 10+ digits with at most one separator between them, so "2019 - 2023" is left alone.
    .replace(/\+?\(?\d(?:(?:\) ?| ?\(|[ .-])?\d){9,}/g, "[phone]")
    .slice(0, MAX_CHARS);
}
