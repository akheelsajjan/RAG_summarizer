// lib/openai-client.js
// OpenAI Chat Completions client for AI Learning Path Generator

const OPENAI_CHAT_URL = 'https://api.openai.com/v1/chat/completions';

class OpenAIClient {
  constructor(apiKey, model = 'gpt-4o-mini') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async _chat(messages, { jsonMode = false } = {}) {
    const body = {
      model: this.model,
      messages,
      temperature: 0.7
    };
    if (jsonMode) {
      body.response_format = { type: 'json_object' };
    }

    const doFetch = async () => {
      const res = await fetch(OPENAI_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(body)
      });
      const raw = await res.text();
      return { res, raw };
    };

    let { res, raw } = await doFetch();
    if (!res.ok && res.status === 429) {
      await new Promise((r) => setTimeout(r, 3500));
      ({ res, raw } = await doFetch());
    }

    if (!res.ok) {
      let detail = `${res.status} ${res.statusText}`;
      try {
        const errJson = JSON.parse(raw);
        if (errJson?.error?.message) detail = errJson.error.message;
      } catch {
        /* keep status line */
      }
      if (res.status === 429) {
        detail +=
          ' Rate limit: wait and retry, or check usage at https://platform.openai.com/usage';
      }
      throw new Error(detail);
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error('Invalid JSON from OpenAI API');
    }

    const content = data?.choices?.[0]?.message?.content;
    if (content == null || String(content).trim() === '') {
      throw new Error('Empty response from OpenAI');
    }
    return String(content);
  }

  async generateJson(userPrompt) {
    const messages = [
      {
        role: 'system',
        content:
          'You are a helpful assistant. Respond with valid JSON only, following the user instructions exactly.'
      },
      { role: 'user', content: userPrompt }
    ];
    const text = await this._chat(messages, { jsonMode: true });
    const cleaned = text
      .replace(/^```(?:json)?\s*\r?\n?/i, '')
      .replace(/\r?\n?```\s*$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (err) {
      throw new Error('Failed to parse OpenAI response as JSON.\nRaw response: ' + cleaned);
    }
  }

  async generateText(userPrompt) {
    const messages = [{ role: 'user', content: userPrompt }];
    const text = await this._chat(messages, { jsonMode: false });
    return text
      .replace(/^```(?:html)?\s*\r?\n?/i, '')
      .replace(/\r?\n?```\s*$/i, '')
      .trim();
  }

  async testApiKey() {
    try {
      const result = await this.generateJson(
        'Return exactly this JSON object: {"hello":"world"}'
      );
      return { success: true, result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
}

export default OpenAIClient;
