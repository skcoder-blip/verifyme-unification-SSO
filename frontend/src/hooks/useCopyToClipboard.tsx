import { useState } from 'react';
import * as clipboard from 'clipboard-polyfill';

type CopiedValue = string | null;
type CopyFn = (text: string) => Promise<boolean>;

export function useCopyToClipboard(): [CopiedValue, CopyFn] {
  const [copiedText, setCopiedText] = useState<CopiedValue>(null);

  const copy: CopyFn = async (text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      } else {
        //polyfill to support copy in http protocol
        await clipboard.writeText(text);
      }
      setCopiedText(text);
      setTimeout(() => {
        setCopiedText(null);
      }, 1000);
      return true;
    } catch (error) {
      console.warn(error);
      setCopiedText(null);
      return false;
    }
  };

  return [copiedText, copy];
}
