// Reads Korean text aloud with the browser's Web Speech API (proposal F8.2). No network or API key.

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
}

/** Speaks the text with a Korean voice when the device has one. Returns false when speech is not available. */
export function speakKorean(text: string, rate = 0.9): boolean {
  if (!canSpeak()) return false
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.rate = rate
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith('ko'))
  if (voice) utterance.voice = voice
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return true
}
