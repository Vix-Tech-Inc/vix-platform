import { chat, type AIMessage } from './ai-provider';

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
  "services": ["List of VIX services that match their needs: Software Development, Data Analytics, AI & ML"],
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

  const messages: AIMessage[] = [
    { role: 'user', content: prompt },
  ];

  try {
    const response = await chat(messages);
    const cleaned = response.text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    const analysis = JSON.parse(cleaned) as FileAnalysis;
    return analysis;
  } catch (error) {
    console.error('File analysis error:', error);
    // Return structured fallback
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
}

// ─── Generate AI response about the file ─────────────────────
export async function generateFileResponse(
  analysis: FileAnalysis,
  extractedText: string,
  fileName: string
): Promise<string> {
  const prompt = `You are Amica, the AI assistant and Marketing Strategist for Vix Technologies. A client has uploaded a document and you have analyzed it.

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

Be specific — mention actual details from the document to show you read it carefully.`;

  const messages: AIMessage[] = [
    { role: 'user', content: prompt },
  ];

  try {
    const response = await chat(messages);
    return response.text;
  } catch {
    return `I've analyzed your document "${fileName}" and identified several key requirements for your ${analysis.projectType}. Based on what I've read, our ${analysis.services.join(' and ')} team would be the best fit for this project. I've noted ${analysis.requirements.length} specific requirements — would you like to discuss these in detail and get a custom quote?`;
  }
}