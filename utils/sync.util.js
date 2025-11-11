const createAxiosClient = require('./api');

const syncUtil = {
    syncTransaction: async (bankNumber, apiKey) => {
        const api = createAxiosClient(apiKey);
        const res = await api.post('/sync', { bank_acc_id: bankNumber });
        return res;
    }
};

module.exports = syncUtil;