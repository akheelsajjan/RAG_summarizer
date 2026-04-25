// background/service-worker.js
// Orchestrates the multi-agent workflow for AI Learning Path Generator

import OpenAIClient from '../lib/openai-client.js';

const DEFAULT_OPENAI_API_KEY = '';

function createClient(apiKey) {
  const key = apiKey && apiKey.length > 0 ? apiKey : DEFAULT_OPENAI_API_KEY;
  return new OpenAIClient(key);
}

// Agent 1: Curriculum Designer
async function runCurriculumDesignerAgent(client, topic) {
  const prompt = `You are a curriculum design expert. Create a structured learning path for: ${topic}\nReturn ONLY valid JSON in this exact format (no markdown, no explanations):\n{\n"topic": "string",\n"totalSteps": number,\n"estimatedTime": "string",\n"steps": [\n{\n"stepNumber": number,\n"title": "string",\n"description": "string",\n"type": "concept|theory|hands-on|quiz",\n"duration": "string",\n"prerequisites": ["string"]\n}\n]\n}\nCreate 5-7 steps from beginner to intermediate level.`;
  return await client.generateJson(prompt);
}

// Agent 2: Content Researcher
async function runContentResearchAgent(client, step) {
  const prompt = `You are a content researcher. Find the best learning resources for this topic:\nStep: ${step.title}\nDescription: ${step.description}\nType: ${step.type}\nReturn ONLY valid JSON (no markdown):\n{\n"stepNumber": number,\n"resources": {\n"videos": [\n{\n"title": "string",\n"url": "youtube_url",\n"duration": "string"\n}\n],\n"articles": [\n{\n"title": "string",\n"url": "string",\n"source": "string"\n}\n],\n"documentation": [\n{\n"title": "string",\n"url": "string"\n}\n],\n"codeExample": "string (if type is hands-on)"\n}\n}\nProvide 2-3 YouTube videos, 2-3 articles, and 1-2 documentation links.\nIf type is \"hands-on\", include a complete code example.`;
  return await client.generateJson(prompt);
}

// Agent 3: UI Generator
async function runUIGeneratorAgent(client, step, resources) {
  const prompt = `You are a UI designer. Create an interactive learning screen for:\nStep ${step.stepNumber}: ${step.title}\nDescription: ${step.description}\nType: ${step.type}\nResources: ${JSON.stringify(resources)}\nGenerate a complete, standalone HTML component with:\n- Beautiful, modern design (use Tailwind CDN or inline CSS)\n- Embedded YouTube video if available\n- Links to articles and documentation\n- If type is \"hands-on\": include Monaco Editor setup with pre-filled code\n- Interactive elements (diagrams, quizzes based on type)\n- Navigation buttons (Previous, Next)\n- Progress indicator\nReturn ONLY the HTML (no markdown, no explanations).\nUse inline styles or include Tailwind CDN.\nMake it visually engaging and educational.`;
  return await client.generateText(prompt);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'test-openai-api-key') {
    (async () => {
      const client = createClient(message.apiKey);
      const result = await client.testApiKey();
      sendResponse(result);
    })();
    return true;
  }
  if (message.action === 'start-learning-path') {
    (async () => {
      const { topic, apiKey } = message;
      try {
        chrome.runtime.sendMessage({ action: 'progress-update', text: 'Designing curriculum...' });
        const client = createClient(apiKey);
        const curriculum = await runCurriculumDesignerAgent(client, topic);
        if (!curriculum || !curriculum.steps) throw new Error('Failed to generate curriculum.');
        chrome.runtime.sendMessage({
          action: 'progress-update',
          text: `Researching resources (Step 1/${curriculum.steps.length})...`
        });
        for (let i = 0; i < curriculum.steps.length; i++) {
          const step = curriculum.steps[i];
          const resources = await runContentResearchAgent(client, step);
          curriculum.steps[i].resources = resources.resources;
          chrome.runtime.sendMessage({
            action: 'progress-update',
            text: `Researching resources (Step ${i + 1}/${curriculum.steps.length})...`
          });
        }
        for (let i = 0; i < curriculum.steps.length; i++) {
          const step = curriculum.steps[i];
          chrome.runtime.sendMessage({
            action: 'progress-update',
            text: `Generating interactive screens (Step ${i + 1}/${curriculum.steps.length})...`
          });
          const html = await runUIGeneratorAgent(client, step, step.resources);
          curriculum.steps[i].ui = html;
        }
        chrome.storage.local.set({ learningCurriculum: curriculum }, () => {
          chrome.runtime.sendMessage({ action: 'learning-path-complete' });
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
              chrome.tabs.sendMessage(tabs[0].id, { action: 'inject-learning-ui', curriculum });
            }
          });
        });
        sendResponse({ success: true });
      } catch (error) {
        chrome.runtime.sendMessage({ action: 'learning-path-error', error: error.message });
        sendResponse({ error: error.message });
      }
    })();
    return true;
  }
});
