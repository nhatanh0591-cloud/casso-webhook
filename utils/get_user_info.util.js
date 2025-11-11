const createAxiosClient = require('./api');

const userUtil = {
    getDetailUser: async (apiKey) => {
        const api = createAxiosClient(apiKey);
        const res = await api.get(`/userInfo`);
        return res;
    }
};

module.exports = userUtil;