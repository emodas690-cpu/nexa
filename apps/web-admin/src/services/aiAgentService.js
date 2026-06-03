import { get, put } from '../apiClient';
export function getAIAgentConfig() {
    return get('/ai-agent');
}
export function updateAIAgentConfig(payload) {
    return put('/ai-agent', payload);
}
//# sourceMappingURL=aiAgentService.js.map