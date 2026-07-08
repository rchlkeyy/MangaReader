const MEDIA_REGEX = /!\[[^\]]*\]\(([^)]+)\)/g;

export function parseCommentPreview(content: string) {
  const mediaUrls: string[] = [];
  let match: RegExpExecArray | null;
  const regex = new RegExp(MEDIA_REGEX);
  while ((match = regex.exec(content)) !== null) {
    if (match[1]) mediaUrls.push(match[1]);
  }
  const text = content.replace(MEDIA_REGEX, "").trim();
  return { text, mediaUrls };
}
