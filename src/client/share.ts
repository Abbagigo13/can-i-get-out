import type { PublicShareSnapshot } from '../shared/share';

export function shareImageUrl(snapshot: PublicShareSnapshot) {
  return snapshot.cardUrl ?? `/api/share/${snapshot.id}/card.svg`;
}

export function shareLink(snapshot: PublicShareSnapshot) {
  return snapshot.liveUrl ?? `${window.location.origin}/share/${snapshot.id}`;
}

export async function downloadShareCard(snapshot: PublicShareSnapshot) {
  const response = await fetch(shareImageUrl(snapshot));
  if (!response.ok) throw new Error('Could not download the share card.');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `can-i-get-out-${snapshot.id}.svg`;
  anchor.click();
  URL.revokeObjectURL(url);
}
