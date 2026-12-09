import axios from "axios";
import { auth } from "../firebase";
import { appConfig } from "../runtimeConfig";
import { getStoredDevContext } from "../utils/devStorage";

const api = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: 30000,
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  const devCtx = getStoredDevContext();
  if (devCtx?.active_role) {
    config.headers["X-Developer-Role"] = devCtx.active_role;
    if (devCtx.dev_class) {
      config.headers["X-Developer-Class"] = devCtx.dev_class;
    }
    if (devCtx.is_incharge !== undefined) {
      config.headers["X-Developer-Incharge"] = devCtx.is_incharge ? "1" : "0";
    }
    if (devCtx.is_coordinator !== undefined) {
      config.headers["X-Developer-Coordinator"] = devCtx.is_coordinator ? "1" : "0";
    }
    if (devCtx.forum_role !== undefined) {
      config.headers["X-Developer-Forum-Role"] = devCtx.forum_role || "none";
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || "Something went wrong";
    window.dispatchEvent(new CustomEvent("api-error", { detail: message }));
    return Promise.reject(err);
  }
);

export default api;
