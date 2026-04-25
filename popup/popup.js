const testApiBtn = document.getElementById('test-api-btn');
const testApiResult = document.getElementById('test-api-result');
// Test OpenAI API key button handler
testApiBtn.addEventListener('click', () => {
  const apiKey = apiKeyInput.value.trim();
  testApiResult.classList.remove('hidden');
  testApiResult.textContent = 'Testing API key...';
  chrome.runtime.sendMessage({ action: 'test-openai-api-key', apiKey }, (result) => {
    if (result && result.success) {
      testApiResult.textContent = '✅ API key is valid!';
      testApiResult.style.color = 'green';
    } else {
      testApiResult.textContent = '❌ API key failed: ' + (result && result.error ? result.error : 'Unknown error');
      testApiResult.style.color = 'red';
    }
  });
});
// popup.js
// Handles popup UI logic for AI Learning Path Generator

const form = document.getElementById('learning-form');
const topicInput = document.getElementById('topic-input');
const apiKeyInput = document.getElementById('api-key-input');
const loadingDiv = document.getElementById('loading');
const loadingText = document.getElementById('loading-text');
const errorMessage = document.getElementById('error-message');
const generateBtn = document.getElementById('generate-btn');

// Load API key from chrome.storage.local
chrome.storage.local.get(['openaiApiKey'], (result) => {
  if (result.openaiApiKey) {
    apiKeyInput.value = result.openaiApiKey;
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMessage.classList.add('hidden');
  loadingDiv.classList.remove('hidden');
  loadingText.textContent = 'Designing curriculum...';
  generateBtn.disabled = true;

  const topic = topicInput.value.trim();
  const apiKey = apiKeyInput.value.trim();

  if (!topic || !apiKey) {
    errorMessage.textContent = 'Please enter a topic and API key.';
    errorMessage.classList.remove('hidden');
    loadingDiv.classList.add('hidden');
    generateBtn.disabled = false;
    return;
  }

  // Save API key to chrome.storage.local
  chrome.storage.local.set({ openaiApiKey: apiKey });

  // Send message to background script to start agent workflow
  chrome.runtime.sendMessage({
    action: 'start-learning-path',
    topic,
    apiKey
  }, (response) => {
    if (chrome.runtime.lastError) {
      errorMessage.textContent = 'Extension error: ' + chrome.runtime.lastError.message;
      errorMessage.classList.remove('hidden');
      loadingDiv.classList.add('hidden');
      generateBtn.disabled = false;
      return;
    }
    if (response && response.error) {
      errorMessage.textContent = response.error;
      errorMessage.classList.remove('hidden');
      loadingDiv.classList.add('hidden');
      generateBtn.disabled = false;
      return;
    }
    // Show loading and wait for progress updates from background
    loadingText.textContent = 'Generating learning path...';
  });
});

// Listen for progress updates from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'progress-update') {
    loadingText.textContent = message.text;
  } else if (message.action === 'learning-path-complete') {
    loadingDiv.classList.add('hidden');
    generateBtn.disabled = false;
    // Optionally show a success message or close popup
    window.close();
  } else if (message.action === 'learning-path-error') {
    errorMessage.textContent = message.error;
    errorMessage.classList.remove('hidden');
    loadingDiv.classList.add('hidden');
    generateBtn.disabled = false;
  }
});
