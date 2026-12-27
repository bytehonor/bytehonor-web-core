import axios from 'axios'
import type {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios'
import type { Secret } from './secret'

export interface ApiBody<T = any> {
  code: number
  data: T
  message?: string
}

export interface RequestOptions {
  baseURL: string
  secret: Secret
  timeout?: number
  headers?: Record<string, string>
  successCode?: number
  unauthorizedCode?: number
  onUnauthorized?: (body: ApiBody) => void
}

export interface RequestInstance extends Omit<
  AxiosInstance,
  'request' | 'get' | 'post' | 'put' | 'delete' | 'patch'
> {
  <T = any>(config: AxiosRequestConfig): Promise<T>
  request<T = any>(config: AxiosRequestConfig): Promise<T>
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  head<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  options<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
}

export function createRequest(options: RequestOptions): RequestInstance {
  const {
    baseURL,
    secret,
    timeout = 10000,
    headers,
    successCode = 0,
    unauthorizedCode = 1001,
    onUnauthorized,
  } = options

  const service = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
      'X-Api-Terminal': secret.terminal(),
    },
  })

  service.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const time = Date.now()
      const token = secret.get(time)
      const path = config.url || ''
      config.headers.set('X-Api-Time', String(time))
      config.headers.set('X-Api-Token', token)
      config.headers.set('X-Api-Sign', secret.sign(path, time, token))
      return config
    },
    (error) => Promise.reject(error),
  )

  service.interceptors.response.use(
    (response) => {
      const body = response.data as ApiBody
      if (body?.code !== successCode) {
        if (body?.code === unauthorizedCode) {
          onUnauthorized?.(body)
        }
        return Promise.reject(body?.message ?? 'Request failed')
      }
      return body.data as any
    },
    (error) => Promise.reject(error),
  )

  return service as unknown as RequestInstance
}
