
export const getLLMConfig = () => {
    try {
        const str = localStorage.getItem('game_llm_config');
        return str ? JSON.parse(str) : {};
    } catch {
        return {};
    }
};

export const saveLLMConfig = (config) => {
    localStorage.setItem('game_llm_config', JSON.stringify(config));
};

export async function* askLLM(history) {
    const cfg = getLLMConfig();
    if (!cfg.baseUrl || !cfg.apiKey) {
        throw new Error("LLM not configured");
    }

    const model = cfg.model || 'gpt-4o-mini';
    const systemPrompt = "You are an expert business management trainer and scenario designer. Create realistic, engaging scenarios that teach practical management skills.";
    
    // Normalize URL
    const baseUrl = cfg.baseUrl.replace(/\/$/, '');
    const url = `${baseUrl}/chat/completions`;

    const body = {
        model,
        stream: true,
        messages: [{ role: 'system', content: systemPrompt }, ...history]
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${cfg.apiKey}`
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const err = await response.text();
            throw new Error(`LLM API Error: ${err}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); // Keep the last partial line

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || trimmed === 'data: [DONE]') continue;
                if (trimmed.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(trimmed.slice(6));
                        const content = data.choices[0]?.delta?.content;
                        if (content) yield content;
                    } catch (e) {
                         // Ignore parse errors for partial chunks
                    }
                }
            }
        }
    } catch (e) {
        console.error("LLM Request Failed:", e);
        throw e;
    }
}
