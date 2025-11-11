const createAxiosClient = require('./api');

const webhookUtil = {
    create: async (data, apiKey) => {
        const api = createAxiosClient(apiKey);
        const res = await api.post('/webhooks', data);
        return res;
    },
    
    getDetailWebhookById: async (webhookId, apiKey) => {
        const api = createAxiosClient(apiKey);
        const res = await api.get(`/webhooks/${webhookId}`);
        return res;
    },
    
    updateWebhookById: async (webhookId, data, apiKey) => {
        const api = createAxiosClient(apiKey);
        const res = await api.put(`/webhooks/${webhookId}`, data);
        return res;
    },
    
    deleteWebhookById: async (webhookId, apiKey) => {
        const api = createAxiosClient(apiKey);
        const res = await api.delete(`/webhooks/${webhookId}`);
        return res;
    },
    
    deleteWebhookByUrl: async (urlWebhook, apiKey) => {
        const api = createAxiosClient(apiKey);
        const query = { params: { webhook: urlWebhook } };
        const res = await api.delete(`/webhooks`, query);
        return res;
    },

    parseOrderId: (caseInsensitive, transactionPrefix, description) => {
        // Parse order ID từ nội dung chuyển khoản
        // VD: PHONG101 T032024 => Room: 101, Period: 03/2024
        let re = new RegExp(transactionPrefix + '(\\d+)\\s*T(\\d{2})(\\d{4})');
        if (!caseInsensitive) {
            re = new RegExp(transactionPrefix + '(\\d+)\\s*T(\\d{2})(\\d{4})', 'i');
        }
        
        const match = description.match(re);
        if (!match) return null;
        
        return {
            room: match[1],
            period: parseInt(match[2]), // Tháng
            year: parseInt(match[3])    // Năm
        };
    }
};

module.exports = webhookUtil;