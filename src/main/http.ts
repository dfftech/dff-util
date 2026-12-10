import { blob } from 'stream/consumers';
import { AppUUID4 } from './util';
import { ConstKeys } from './const-keys';

export enum RespType {
  JSON = 'json',
  TEXT = 'text',
  BLOB = 'blob',
  FORM_DATA = 'formData',
  ARRAY_BUFFER = 'arrayBuffer',
}

export const HttpHeaders = {
  'Content-Type': 'application/json',
  authorization: null,
  'x-request-id': null,
  'x-session-id': null,
};

export const BaseHeaders = {
  authorization: null,
  'x-request-id': null,
  'x-session-id': null,
};

export const HttpMethods = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE"
};

export class Http {
  static API_BASE_URL = "";
  /** Shared by every request until the caller sets 'x-session-id' in headers. */
  static SESSION_ID: string = AppUUID4();
  /** Cookie mode for every request except CloudUpload: 'include' (default), 'same-origin' or 'omit'. */
  static CREDENTIALS: RequestCredentials = 'include';
  static TOKEN_URL = `/apisix/plugin/jwt/sign`;

  private static async RespData(response: Response, type: RespType = RespType.JSON) {
    if (!response.ok) {
      const data = await response.text();
      if ((data && data.startsWith('{')) || data.startsWith('[')) {
        throw JSON.parse(data);
      } else {
        throw data;
      }
    }
    switch (type) {
      case RespType.JSON:
        return await response?.json();
      case RespType.TEXT:
        return await response?.text();
      case RespType.BLOB:
        return await response?.blob();
      case RespType.FORM_DATA:
        return await response?.formData();
      case RespType.ARRAY_BUFFER:
        return await response?.arrayBuffer();
      case RespType.BLOB:
        return await response?.blob();
      default:
        return null;
    }
  }
  static async Get(url: string, params: any, headers: any, type: RespType = RespType.JSON) {
    url = url.startsWith('http') ? url : Http.API_BASE_URL + url;
    const fullUrl = params ? `${url}?${new URLSearchParams(params).toString()}` : url;
    headers = headers || HttpHeaders;
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: 'GET', credentials: Http.CREDENTIALS, headers: headers };
      const response = await fetch(fullUrl, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: fullUrl, requestId: headers['x-request-id'], error: Http.ErrorWrapper(error) };
    }
  }

  static async Post(url: string, data: any, headers: any, type: RespType = RespType.JSON) {
    url = url.startsWith('http') ? url : Http.API_BASE_URL + url;
    headers = headers || HttpHeaders;
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: 'POST', credentials: Http.CREDENTIALS, body: JSON.stringify(data), headers: headers };
      const response = await fetch(url, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: url, requestId: headers['x-request-id'], body: data, error: Http.ErrorWrapper(error) };
    }
  }

  static async Put(url: string, data: any, headers: any, type: RespType = RespType.JSON) {
    url = url.startsWith('http') ? url : Http.API_BASE_URL + url;
    headers = headers || HttpHeaders;
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: 'PUT', credentials: Http.CREDENTIALS, body: JSON.stringify(data), headers: headers };
      const response = await fetch(url, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: url, requestId: headers['x-request-id'], body: data, error: Http.ErrorWrapper(error) };
    }
  }

  static async Patch(url: string, data: any, headers: any, type: RespType = RespType.JSON) {
    url = url.startsWith('http') ? url : Http.API_BASE_URL + url;
    headers = headers || HttpHeaders;
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: 'PATCH', credentials: Http.CREDENTIALS, body: JSON.stringify(data), headers: headers };
      const response = await fetch(url, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: url, requestId: headers['x-request-id'], body: data, error: Http.ErrorWrapper(error) };
    }
  }

  static async Delete(url: string, params: any, headers: any, type: RespType = RespType.JSON) {
    url = url.startsWith('http') ? url : Http.API_BASE_URL + url;
    const fullUrl = params ? `${url}?${new URLSearchParams(params).toString()}` : url;
    headers = headers || HttpHeaders;
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: 'DELETE', credentials: Http.CREDENTIALS, headers: headers };
      const response = await fetch(fullUrl, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: fullUrl, requestId: headers['x-request-id'], error: Http.ErrorWrapper(error) };
    }
  }

  static async Token(sessionInfo: any, appKey: string, apiKey?: string, type: RespType = RespType.TEXT) {
    const url = `${Http.API_BASE_URL}${Http.TOKEN_URL}`;
    const params = { key: appKey, payload: JSON.stringify(sessionInfo) };
    const fullUrl = `${url}?${new URLSearchParams(params).toString()}`;
    const headers: any = { ...Headers, 'X-API-KEY': apiKey || '' };
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: 'GET', credentials: Http.CREDENTIALS, headers: headers };
      const response = await fetch(fullUrl, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: fullUrl, requestId: headers['x-request-id'], error: Http.ErrorWrapper(error) };
    }
  }

  static async FormUpload(
    url: string,
    file: File,
    isHeadersAddMultiForm: boolean = false,
    data: Record<string, any> = {},
    headers: any = BaseHeaders,
    method: 'POST' | 'PUT' = 'PUT',
    type: RespType = RespType.JSON,
  ) {
    url = url.startsWith('http') ? url : Http.API_BASE_URL + url;
    const formData = new FormData();
    formData.append('file', file);
    for (const key in data) {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    }
    if (isHeadersAddMultiForm) {
      headers = { ...headers, 'Content-Type': headers['Content-Type'] || 'multipart/form-data' };
    }
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = {
        method: method,
        credentials: Http.CREDENTIALS,
        body: formData,
        headers: { ...headers },
      };
      const response = await fetch(url, requestOptions);
      return await Http.RespData(response, type);
    } catch (error: any) {
      throw { url: url, requestId: headers['x-request-id'], error: Http.ErrorWrapper(error) };
    }
  }

  static async CloudUpload(fullUrl: string, file: File, headers: any = null, method: 'POST' | 'PUT' = 'PUT') {
    headers = headers || {
      'Content-Type': file.type,
    };
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    try {
      const requestOptions: any = {
        method: method,
        body: file,
        headers: { ...headers },
      };
      const response = await fetch(fullUrl, requestOptions);
      return response;
    } catch (error: any) {
      throw { url: fullUrl, requestId: headers['x-request-id'], error: Http.ErrorWrapper(error) };
    }
  }

  static async FileDownload(fullUrl: string, params: any, headers: any = HttpHeaders, method: string = 'GET') {
    fullUrl = params ? `${fullUrl}?${new URLSearchParams(params).toString()}` : fullUrl;
    headers = headers || HttpHeaders;
    headers['x-request-id'] = headers['x-request-id'] || AppUUID4();
    headers['x-session-id'] = headers['x-session-id'] || Http.SESSION_ID;
    try {
      const requestOptions: any = { method: method, credentials: Http.CREDENTIALS, headers: headers };
      const response = await fetch(fullUrl, requestOptions);
      const blob = await response.blob();
      return blob;
    } catch (error: any) {
      throw { url: fullUrl, requestId: headers['x-request-id'], error: Http.ErrorWrapper(error) };
    }
  }

  static ErrorWrapper(errorData: any) {
    if (typeof errorData === 'string') {
      const text = errorData.trim() || ConstKeys.MESSAGE_NOT_FOUND;
      return { message: text };
    }
    if (errorData === null || errorData === undefined || typeof errorData !== 'object') {
      return { message: ConstKeys.MESSAGE_NOT_FOUND };
    }
    if (errorData.message) {
      return errorData;
    }
    return { ...errorData, message: errorData.internal_message || ConstKeys.MESSAGE_NOT_FOUND };
  }
}
