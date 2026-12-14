import type { AnchorHTMLAttributes, MouseEvent, Ref } from "react";
import { hrefToHash, navigate } from "./router";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  prefetch?: boolean;
  scroll?: boolean;
  replace?: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

/** Stand-in for next/link: a normal link that switches screens without leaving the page. */
export default function Link({ href, prefetch: _prefetch, scroll, replace, onClick, ...rest }: Props) {
  void _prefetch;
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href, replace ? "replace" : "push", { scroll });
  };
  return <a href={hrefToHash(href)} onClick={handle} {...rest} />;
}
