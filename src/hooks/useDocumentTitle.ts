/**
 * Sets the text in the browser tab, e.g. useDocumentTitle('Products') → "Products · StockPilot".
 * `useEffect` runs code after React has drawn the screen, here whenever `title` changes.
 */
import { useEffect } from 'react';
import { env } from '@/config/env';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · ${env.appName}`;
  }, [title]);
}
