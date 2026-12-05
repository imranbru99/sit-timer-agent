const HELD_PHRASES = ["kill myself", "suicide", "want to die", "end my life"] as const;

export function noteHeld(note: string) {
  const folded = note.toLowerCase();
  return HELD_PHRASES.some((phrase) => folded.includes(phrase));
}
