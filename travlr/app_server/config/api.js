// Every page gets its data from the REST API through this function,
// the same API the admin site uses. It returns the status code with the data,
// so the controller can decide what to show.
const apiUrl = process.env.API_URL || `http://localhost:${process.env.PORT || '3000'}/api`;

const callApi = async (path, { method = 'GET', body, token } = {}) => {
    const headers = { 'Accept': 'application/json' };
    if (body) {
        headers['Content-Type'] = 'application/json';
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(apiUrl + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    });
    return {
        ok: response.ok,
        status: response.status,
        data: await response.json()
    };
};

module.exports = callApi;
