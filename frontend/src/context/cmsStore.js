import { createContext, useContext } from 'react';

export const CmsContext = createContext({
  globalSettings: null,
  pages: [],
  loading: false,
  refreshCms: async () => {},
  resolvePageForPath: () => null,
});

export function useCms() {
  return useContext(CmsContext);
}
