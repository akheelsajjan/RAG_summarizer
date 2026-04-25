// lib/agents.js
// Multi-agent workflow for AI Learning Path Generator

import OpenAIClient from './openai-client.js';

export async function runCurriculumDesignerAgent(client, topic) {
  const prompt = `You are a curriculum design expert. Create a structured learning path for: ${topic}\nReturn ONLY valid JSON in this exact format (no markdown, no explanations):\n{\n"topic": "string",\n"totalSteps": number,\n"estimatedTime": "string",\n"steps": [\n{\n"stepNumber": number,\n"title": "string",\n"description": "string",\n"type": "concept|theory|hands-on|quiz",\n"duration": "string",\n"prerequisites": ["string"]\n}\n]\n}\nCreate 5-7 steps from beginner to intermediate level.`;
  return await client.generateJson(prompt);
}

export async function runContentResearchAgent(client, step) {
  const prompt = `You are a content researcher. Find the best learning resources for this topic:\nStep: ${step.title}\nDescription: ${step.description}\nType: ${step.type}\nReturn ONLY valid JSON (no markdown):\n{\n"stepNumber": number,\n"resources": {\n"videos": [\n{\n"title": "string",\n"url": "youtube_url",\n"duration": "string"\n}\n],\n"articles": [\n{\n"title": "string",\n"url": "string",\n"source": "string"\n}\n],\n"documentation": [\n{\n"title": "string",\n"url": "string"\n}\n],\n"codeExample": "string (if type is hands-on)"\n}\n}\nProvide 2-3 YouTube videos, 2-3 articles, and 1-2 documentation links.\nIf type is \"hands-on\", include a complete code example.`;
  return await client.generateJson(prompt);
}

export async function runUIGeneratorAgent(client, step, resources) {
  const prompt = `You are a UI designer. Create an interactive learning screen for:\nStep ${step.stepNumber}: ${step.title}\nDescription: ${step.description}\nType: ${step.type}\nResources: ${JSON.stringify(resources)}\nGenerate a complete, standalone HTML component with:\n- Beautiful, modern design (use Tailwind CDN or inline CSS)\n- Embedded YouTube video if available\n- Links to articles and documentation\n- If type is \"hands-on\": include Monaco Editor setup with pre-filled code\n- Interactive elements (diagrams, quizzes based on type)\n- Navigation buttons (Previous, Next)\n- Progress indicator\nReturn ONLY the HTML (no markdown, no explanations).\nUse inline styles or include Tailwind CDN.\nMake it visually engaging and educational.`;
  return await client.generateText(prompt);
}
