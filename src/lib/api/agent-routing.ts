import { detectAgent } from '@/lib/api/voice-provider';

// Asking ABOUT an agent is answered where it is asked ("who is nex", "difference between nex and amica")
const ABOUT_AGENTS =
  /\b(?:who|what)(?:\s+is|\s+are|'s|s)\s+(?:this\s+)?(?:nex|amica)\b|\bwhat\s+(?:does|do|can)\s+(?:nex|amica)\b|\bwhere\s+is\s+(?:nex|amica)\b|\b(?:difference|different|compare|versus|vs)\b[^.?!]{0,40}\b(?:nex|amica)\b|\b(?:nex|amica)\b[^.?!]{0,40}\b(?:difference|different|versus|vs)\b|\btell me (?:more )?about (?:nex|amica)\b/i;

// Clearly asking to talk to Nex
const EXPLICIT_REQUEST =
  /\b(?:speak|talk|chat|connect|transfer|put|get|bring|switch|pass|hand|refer|take)\b[^.?!]{0,40}\bnex+\b/i;

// Any standalone mention of the name. Typos in the surrounding words ("spek to nex") don't matter.
// \b keeps "next" and "nexus" from matching.
const NEX_NAME = /\bnex+\b/i;

// Asking for a technical person without naming Nex
const TECH_PERSON =
  /\b(?:technical|tech)\s+(?:person|people|specialist|expert|engineer|developer|team|guy|support)\b|\b(?:someone|somebody)\s+(?:more\s+)?technical\b/i;

/** True when the visitor is asking to be connected to Nex. */
export function wantsNex(message: string): boolean {
  if (EXPLICIT_REQUEST.test(message)) return true;
  if (ABOUT_AGENTS.test(message)) return false;
  return NEX_NAME.test(message) || TECH_PERSON.test(message);
}

/** True when a message sent in Amica's chat should move the visitor into Nex's chat. */
export function shouldHandOffToNex(message: string): boolean {
  if (wantsNex(message)) return true;
  if (ABOUT_AGENTS.test(message)) return false;
  // Technical topics. The word "nex" is blanked out so a mere mention never counts.
  return detectAgent(message.replace(/\bnex+\b/gi, ' '), 'amica') === 'nex';
}