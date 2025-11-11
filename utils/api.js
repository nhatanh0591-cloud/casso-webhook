const axios = require("axios");
const queryString = require("query-string");

const createAxiosClient = (apiKey) => {
    const axiosClient = axios.create({
        baseURL: 'https://oauth.casso.vn/v2',
        headers: {
            "content-type": "application/json",
            "Authorization": `Apikey ${apiKey}`,
        },
        paramsSerializer: (params) => queryString.stringify(params),
    });

    axiosClient.interceptors.request.use(async (config) => {
        return config;
    });

    axiosClient.interceptors.response.use(
        (response) => {
            if (response && response.data) return response.data;
            return response;
        },
        (error) => {
            console.error('Casso API Error:', error.response?.data || error.message);
            throw error;
        }
    );

    return axiosClient;
};

module.exports = createAxiosClient;