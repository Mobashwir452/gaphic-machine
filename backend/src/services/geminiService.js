export async function generateFigmaGuideline(codeSnippet, apiKey) {
  // Using gemini-3-flash-preview
  const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";
  
  const prompt = `
You are an expert UI/UX designer and developer building a direct Code-to-Figma engine.
I will provide you with HTML/CSS code. Your job is to analyze the layout, CSS positioning, transformations, and visual structure to output a High-Fidelity JSON response.

CRITICAL INSTRUCTIONS FOR FIGMA JSON:
- You MUST calculate approximate absolute 'x' and 'y' coordinates for every node based on CSS positioning (absolute, fixed) or flexbox/grid layout. If an element is absolutely positioned, give it the exact x, y in pixels.
- If CSS has 'transform: rotate(...)', calculate the 'rotation' angle in degrees.
- If CSS has 'opacity', set 'opacity' as a number between 0 and 1.
- Include 'width' and 'height' for all frames and text layers.
- For TEXT nodes, include 'textAlignHorizontal' (LEFT, CENTER, RIGHT) and 'textAlignVertical' (TOP, CENTER, BOTTOM), 'fontSize', 'fontFamily', 'fontWeight', 'letterSpacing' (in pixels).
- You MUST nest children correctly inside parent FRAMEs.
- If an element is just a visual shape or border, you can use 'RECTANGLE' or 'FRAME'.
- Calculate solid 'backgroundColor' and 'strokeColor' / 'strokeWeight' if applicable.
- Make sure to add image placeholders as FRAME with a specific name like "Model Image Placeholder".

HTML/CSS Code:
\`\`\`
${codeSnippet}
\`\`\`

Return ONLY valid JSON without any markdown formatting blocks. Do not add any conversational text.
Example format:
{
  "text_guideline": "Step 1: Create a Desktop frame...",
  "figma_nodes": [
    { 
      "type": "FRAME", "name": "Container", 
      "x": 0, "y": 0, "width": 1080, "height": 1350, "backgroundColor": "#ffffff", 
      "children": [
        { "type": "TEXT", "name": "Title", "x": 100, "y": 50, "rotation": -90, "opacity": 0.8, "text": "HELLO", "fontSize": 24 }
      ] 
    }
  ]
}
`;

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API Error: ${response.statusText}`);
  }

  const data = await response.json();
  const text = data.candidates[0].content.parts[0].text;
  
  // Clean up markdown block if the model outputs it
  let cleanJson = text.trim();
  if (cleanJson.startsWith('\`\`\`json')) {
      cleanJson = cleanJson.substring(7);
  }
  if (cleanJson.endsWith('\`\`\`')) {
      cleanJson = cleanJson.substring(0, cleanJson.length - 3);
  }
  
  return JSON.parse(cleanJson.trim());
}
