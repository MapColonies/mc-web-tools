import { InjectedAuth } from '@map-colonies/react-components';
import appConfig from './Config';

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

export const appendAuthQueryParameters = (url: string, auth?: InjectedAuth): string => {
  if (!auth?.queryParameters) {
    return url;
  }
  const result = new URL(url, window.location.origin);
  Object.entries(auth.queryParameters).forEach(([name, value]) =>
    result.searchParams.set(name, value)
  );
  return result.toString();
};
