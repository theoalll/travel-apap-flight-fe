import axios from "axios";

const authApi = axios.create({
  baseURL: 'http://2306217071-be.hafizmuh.site',
  timeout: 10000,
  validateStatus: () => true,
});

export default authApi;
