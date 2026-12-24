import { chat, type AIMessage } from './ai-provider';
import { buildAmicaPrompt } from './agent-prompts';

export type FileAnalysis = {
  projectType: string;
  services: string[];
  requirements: string[];
  budget?: string;
  timeline?: string;
  industry?: string;
  technologies?: string[];
  keyInsights: string[];
  suggestedQuestions: string[];
  summary: string;
  clientContext: string;
};

const ANALYST_SYSTEM =
  'You are a precise document analyst for Vix Technologies. Reply with one valid JSON object and nothing else: no markdown, no commentary.';

function fallbackAnalysis(fileName: string): FileAnalysis {
  return {
    projectType: 'Technology Project',
    services: ['Software Development'],
    requirements: ['Custom software solution required'],
    budget: 'Not specified',
    timeline: 'Not specified',
    industry: 'Not specified',
    technologies: [],
    keyInsights: [
      `Document "${fileName}" was successfully uploaded`,
      'Manual review recommended for detailed requirements',
    ],
    suggestedQuestions: [
      'Can you tell me more about your specific requirements?',
      'What is your expected timeline for this project?',
      'Do you have a budget range in mind?',
    ],
    summary: `A document "${fileName}" has been uploaded. Our team will review it and provide personalized recommendations.`,
    clientContext: 'Document uploaded for review',
  };
}

// Models sometimes wrap JSON in fences or add a sentence around it: take the outermost {...}
function parseJsonObject(text: string): Record<string, unknown> {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON object in the reply');
  return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
}

const asStringArray = (value: unknown, fallback: string[]): string[] =>
  Array.isArray(value) ? value.map(String).filter(Boolean) : fallback;

// ─── Analyze file content with AI ────────────────────────────
export async function analyzeFileWithAI(
  extractedText: string,
  fileName: string,
  fileType: string
): Promise<FileAnalysis> {
  const prompt = `You are analyzing a document uploaded by a potential client of VIX Technologies.

## Document Details
- File Name: ${fileName}
- File Type: ${fileType.toUpperCase()}

## Document Content
${extractedText.slice(0, 8000)}

## Your Task
Analyze this document and extract all relevant information to help Vix Technologies understand this client's needs. Return a JSON response with this exact structure:

{
  "projectType": "Brief description of what they need (e.g., 'E-commerce Platform', 'Data Analytics Dashboard', 'AI Chatbot')",
  "services": ["List of Vix services that match their needs: Software Development, Data Analytics, AI & ML"],
  "requirements": ["Key requirement 1", "Key requirement 2", "...up to 8 requirements"],
  "budget": "Estimated budget if mentioned or 'Not specified'",
  "timeline": "Timeline if mentioned or 'Not specified'",
  "industry": "Their industry/sector",
  "technologies": ["Technologies mentioned or implied"],
  "keyInsights": ["Important insight 1", "Important insight 2", "...up to 5 insights"],
  "suggestedQuestions": ["Follow-up question 1", "Follow-up question 2", "...up to 4 questions to ask the client"],
  "summary": "2-3 sentence summary of what this client needs and how VIX can help",
  "clientContext": "Brief context about who this client appears to be and what stage they are at"
}

Respond ONLY with valid JSON. No markdown, no explanation.`;

  const messages: AIMessage[] = [{ role: 'user', content: prompt }];

  try {
    const response = await chat(messages, {
      systemPromptOverride: ANALYST_SYSTEM,
      knowledge: false,
      maxTokens: 1400,
      temperature: 0.2,
    });

    const parsed = parseJsonObject(response.text);
    const base = fallbackAnalysis(fileName);

    return {
      projectType: typeof parsed.projectType === 'string' ? parsed.projectType : base.projectType,
      services: asStringArray(parsed.services, base.services),
      requirements: asStringArray(parsed.requirements, base.requirements),
      budget: typeof parsed.budget === 'string' ? parsed.budget : base.budget,
      timeline: typeof parsed.timeline === 'string' ? parsed.timeline : base.timeline,
      industry: typeof parsed.industry === 'string' ? parsed.industry : base.industry,
      technologies: asStringArray(parsed.technologies, []),
      keyInsights: asStringArray(parsed.keyInsights, base.keyInsights),
      suggestedQuestions: asStringArray(parsed.suggestedQuestions, base.suggestedQuestions),
      summary: typeof parsed.summary === 'string' ? parsed.summary : base.summary,
      clientContext:
        typeof parsed.clientContext === 'string' ? parsed.clientContext : base.clientContext,
    };
  } catch (error) {
    console.error('File analysis error:', error);
    return fallbackAnalysis(fileName);
  }
}

// ─── Generate AI response about the file ─────────────────────
export async function generateFileResponse(
  analysis: FileAnalysis,
  extractedText: string,
  fileName: string
): Promise<string> {
  const prompt = `A client has uploaded a document and you have analyzed it.

## Document Analysis Results
Project Type: ${analysis.projectType}
Services Needed: ${analysis.services.join(', ')}
Industry: ${analysis.industry}
Budget: ${analysis.budget}
Timeline: ${analysis.timeline}

## Key Requirements Identified
${analysis.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}

## Key Insights
${analysis.keyInsights.map((i) => `- ${i}`).join('\n')}

## Client Context
${analysis.clientContext}

## Your Task
Write a warm, professional, and helpful response (3-4 sentences) that:
1. Acknowledges what you understood from their document
2. Confirms which Vix services are most relevant
3. Highlights 1-2 key insights showing you truly understood their needs
4. Ends with a clear next step (getting a quote, scheduling a call, etc.)

Be specific: mention actual details from the document to show you read it carefully.`;

  const messages: AIMessage[] = [{ role: 'user', content: prompt }];

  try {
    const response = await chat(messages, {
      systemPromptOverride: buildAmicaPrompt({}),
      knowledge: false,
      maxTokens: 400,
    });
    return response.text;
  } catch {
    return `I've analyzed your document "${fileName}" and identified several key requirements for your ${analysis.projectType}. Based on what I've read, our ${analysis.services.join(' and ')} team would be the best fit for this project. I've noted ${analysis.requirements.length} specific requirements. Would you like to discuss these in detail and get a custom quote?`;
  }
}