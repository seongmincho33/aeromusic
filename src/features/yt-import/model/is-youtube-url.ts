const YT_RX = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be|music\.youtube\.com)\//i;

export function isYoutubeUrl(input: string): boolean {
  return YT_RX.test(input.trim());
}

export function isLikelyHttpUrl(input: string): boolean {
  return /^https?:\/\//i.test(input.trim());
}
