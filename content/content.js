// content/content.js
// Injects the learning UI overlay and handles navigation/progress

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'inject-learning-ui') {
    injectLearningUI(message.curriculum);
  }
});

function injectLearningUI(curriculum) {
  // Remove existing overlay if present
  const existing = document.getElementById('ai-learning-overlay');
  if (existing) existing.remove();

  // Create overlay
  const overlay = document.createElement('div');
  overlay.id = 'ai-learning-overlay';
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.zIndex = '999999';
  overlay.style.background = 'rgba(30, 27, 75, 0.95)';
  overlay.style.overflow = 'auto';
  overlay.tabIndex = 0;

  // Progress state
  let currentStep = 0;
  const totalSteps = curriculum.steps.length;

  // Progress tracking
  chrome.storage.local.get(['learningProgress'], (result) => {
    if (result.learningProgress && result.learningProgress.topic === curriculum.topic) {
      currentStep = result.learningProgress.currentStep || 0;
    }
    renderStep();
  });

  function renderStep() {
    overlay.innerHTML = '';
    // Progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'learning-progress-bar';
    progressBar.innerHTML = `<div style="height:8px;background:linear-gradient(to right,#7c3aed,#2563eb);border-radius:4px;width:${((currentStep+1)/totalSteps)*100}%"></div>`;
    overlay.appendChild(progressBar);
    // Step UI
    const step = curriculum.steps[currentStep];
    const stepContainer = document.createElement('div');
    stepContainer.className = 'learning-step-container';
    stepContainer.innerHTML = step.ui;
    overlay.appendChild(stepContainer);
    // Navigation
    const nav = document.createElement('div');
    nav.className = 'learning-nav flex justify-between mt-4 px-8';
    nav.innerHTML = `
      <button id="prev-btn" class="bg-gray-200 px-4 py-2 rounded shadow hover:bg-gray-300" ${currentStep===0?'disabled':''}>Previous</button>
      <span class="text-white font-semibold">Step ${currentStep+1} of ${totalSteps}</span>
      <button id="next-btn" class="bg-blue-500 text-white px-4 py-2 rounded shadow hover:bg-blue-600" ${currentStep===totalSteps-1?'disabled':''}>Next</button>
      <button id="close-btn" class="ml-4 bg-red-500 text-white px-4 py-2 rounded shadow hover:bg-red-600">Close</button>
    `;
    overlay.appendChild(nav);
    // Save progress
    chrome.storage.local.set({ learningProgress: { topic: curriculum.topic, currentStep } });
    // Monaco Editor setup if present
    if (step.type === 'hands-on' && window.monaco === undefined) {
      loadMonacoEditor();
    }
    // Navigation handlers
    nav.querySelector('#prev-btn').onclick = () => {
      if (currentStep > 0) {
        currentStep--;
        renderStep();
      }
    };
    nav.querySelector('#next-btn').onclick = () => {
      if (currentStep < totalSteps-1) {
        currentStep++;
        renderStep();
      }
    };
    nav.querySelector('#close-btn').onclick = () => {
      overlay.remove();
    };
    // Keyboard navigation
    overlay.onkeydown = (e) => {
      if (e.key === 'ArrowRight') nav.querySelector('#next-btn').click();
      if (e.key === 'ArrowLeft') nav.querySelector('#prev-btn').click();
      if (e.key === 'Escape') nav.querySelector('#close-btn').click();
    };
  }

  // Monaco Editor loader
  function loadMonacoEditor() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs/loader.js';
    script.onload = () => {
      window.require.config({ paths: { 'vs': 'https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs' } });
      window.require(['vs/editor/editor.main'], () => {
        // Monaco loaded
      });
    };
    document.body.appendChild(script);
  }

  document.body.appendChild(overlay);
}
