// Splits a short text into sentences in any of the four languages.
export const sentences = text => text.split(/(?<=[.!?؟]["”»)]?)\s+(?=["“«(]?[\p{Lu}\p{Script=Arabic}\p{N}])/u)
