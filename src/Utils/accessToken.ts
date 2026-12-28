import { InjectedAuth } from '@map-colonies/react-components';
import appConfig from './Config';

/** The configured access token (ACCESS_TOKEN_TOKEN_VALUE) as a header or a query parameter, per ACCESS_TOKEN_INJECTION_TYPE. */
export const getInjectedAuth = (): InjectedAuth | undefined => {
  const { injectionType, attributeName, tokenValue } = appConfig.accessToken;
  if (!tokenValue) {
    return undefined;
  }
  const credentials = { [attributeName]: tokenValue };
  return injectionType?.toLowerCase() === 'header'
    ? { headers: credentials }
    : { queryParameters: credentials };
};

/** Sets the query parameters of `auth` on `url` (replacing any of the same name). */
export const withAuthQueryParameters = (url: string, auth?: InjectedAuth): string => {
  if (!auth?.queryParameters || url.startsWith('data:')) {
    return url;
  }
  const result = new URL(url, window.location.origin);
  Object.entries(auth.queryParameters).forEach(([name, value]) =>
    result.searchParams.set(name, value)
  );
  return result.toString();
};
