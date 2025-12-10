
export function parseRelaxedJSON(str) {
  let s = str.trim();
  
  // Remove markdown code blocks
  s = s.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '');
  const codeBlockMatch = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) s = codeBlockMatch[1].trim();
  
  // Clean up potential "stuttering" (duplicate lines) logic
  const lines = s.split('\n');
  if (lines.length > 5) { 
    const cleanedLines = [];
    const seen = new Set();
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '{' || trimmed === '}' || trimmed === '},' || trimmed === ']' || trimmed.length < 3) {
        cleanedLines.push(line);
      } else if (!seen.has(trimmed)) {
        seen.add(trimmed);
        cleanedLines.push(line);
      }
    }
    if (cleanedLines.length < lines.length * 0.8) {
      s = cleanedLines.join('\n');
    }
  }

  // Find the OUTERMOST JSON object
  const firstOpenBrace = s.indexOf('{');
  const lastCloseBrace = s.lastIndexOf('}');
  
  if (firstOpenBrace !== -1 && lastCloseBrace !== -1 && lastCloseBrace > firstOpenBrace) {
    s = s.substring(firstOpenBrace, lastCloseBrace + 1);
  }
  
  // Remove trailing commas
  s = s.replace(/,(\s*[}\]])/g, '$1');
  
  // Fix unquoted keys
  s = s.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');
  
  // Remove any control characters
  s = s.replace(/[\x00-\x1F\x7F]/g, '');
  
  try {
    return JSON.parse(s);
  } catch (e) {
    console.warn("Primary parse failed, trying relaxed approach:", e);
    try {
       return JSON.parse(s.replace(/[\r\n\t]/g, ' '));
    } catch (finalError) {
       console.error("JSON Parse Failed Details:", finalError, "\nInput (truncated):", s.substring(0, 200));
       throw new Error(`JSON parsing failed: ${finalError.message}`);
    }
  }
}
