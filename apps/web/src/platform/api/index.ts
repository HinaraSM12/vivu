import { localApi } from './local-api';
import { createRemoteApi } from './remote-api';
import type { VivuApi } from './vivu-api';

const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const vivuApi: VivuApi = baseUrl
  ? createRemoteApi({ baseUrl })
  : localApi;
