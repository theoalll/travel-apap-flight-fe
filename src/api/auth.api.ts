import axios from "axios";

const authApi = axios.create({
  baseURL: 'http://2306217071-be.hafizmuh.site/api/auth',
  timeout: 10000,
  validateStatus: () => true,
});

export default authApi;
