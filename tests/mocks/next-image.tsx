import type { ImgHTMLAttributes, ReactElement } from "react";

type MockImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
};

/**
 * Next's Image needs the Next runtime. Component tests only care about the
 * rendered alt text and src, so this keeps jsdom focused on behaviour.
 */
export default function MockImage({
  fill: _fill,
  priority: _priority,
  sizes: _sizes,
  quality: _quality,
  placeholder: _placeholder,
  blurDataURL: _blurDataURL,
  ...props
}: MockImageProps): ReactElement {
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={props.alt ?? ""} {...props} />;
}
