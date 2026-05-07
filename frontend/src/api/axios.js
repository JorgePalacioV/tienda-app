import axios from 'axios';

// En producción usa la misma URL base; en desarrollo apunta al backend local
const baseURL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

const api = axios.create({ baseURL });

export default api;
