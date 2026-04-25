# AI Learning Path Generator Chrome Extension

Generate dynamic, interactive learning paths for any topic using the OpenAI API (`gpt-4o-mini` by default).

---

## Features
- Enter any topic and get a structured, interactive curriculum
- Multi-agent workflow (Curriculum Designer, Content Researcher, UI Generator)
- Embedded YouTube videos, articles, documentation, and code playgrounds
- Monaco Editor integration for hands-on coding steps
- Progress tracking and resume support
- Modern, responsive UI (Tailwind CSS)

---

## Setup Instructions

### 1. Get an OpenAI API Key
- Go to [OpenAI API keys](https://platform.openai.com/api-keys) and create a key.
- Copy your API key (starts with `sk-...`).

### 2. Load the Extension in Chrome
1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode" (top right).
4. Click "Load unpacked" and select the `ai-learning-extension` folder.
5. The extension icon should appear in your toolbar.

### 3. Usage
1. Click the extension icon.
2. Enter a topic (e.g., "RAG", "React Hooks") and your OpenAI API key.
3. Click "Generate Learning Path".
4. Wait for the agents to generate your curriculum and resources.
5. The interactive learning UI will appear on the current page.
6. Navigate through steps, complete hands-on coding, and track your progress.

### 4. Example Topics to Try
- RAG (Retrieval Augmented Generation)
- React Hooks
- Python Decorators
- REST API Design
- Machine Learning Basics

### 5. Troubleshooting
- **OpenAI API errors:** Double-check your API key, billing, and rate limits on the OpenAI dashboard.
- **No UI appears:** Make sure you are on a regular web page (not Chrome Web Store or internal pages).
- **Progress not saving:** Ensure Chrome has storage permissions enabled.
- **Still stuck?** Open the DevTools console for errors and report issues.

---

## Project Structure

```
ai-learning-extension/
├── manifest.json
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── content/
│   ├── content.js
│   ├── learning-ui.html
│   └── learning-ui.css
├── background/
│   └── service-worker.js
├── lib/
│   ├── openai-client.js
│   ├── agents.js
│   └── ui-generator.js
├── assets/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

---

## Development Notes
- API calls use OpenAI Chat Completions (`/v1/chat/completions`), JSON mode for structured agents, and plain text for HTML generation.
- Multi-agent workflow is orchestrated in the background script.
- UI is injected as a fullscreen overlay via content script.
- Monaco Editor is loaded via CDN for hands-on steps.
- All progress is saved in `chrome.storage.local`.
- See code comments for implementation details.

---

## Step-by-Step Testing Guide
1. Load the extension as described above.
2. Enter a test topic (e.g., "RAG").
3. Verify curriculum is generated and resources appear for each step.
4. Check that Monaco Editor loads for hands-on steps.
5. Navigate between steps and see progress bar update.
6. Close and reopen the UI to test resume functionality.
7. Try with different topics and API keys.

---

Youtube Link : https://www.youtube.com/watch?v=gue5E163z3s
