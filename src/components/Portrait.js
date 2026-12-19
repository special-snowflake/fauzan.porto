import Image from 'next/image';

/** Feature portrait. Static on purpose: nothing should move under the pointer. */
const Portrait = ({ src, alt, priority = false }) => (
  <div className="portrait">
    <Image
      src={src}
      fill
      sizes="(max-width: 768px) 100vw, 520px"
      alt={alt}
      className="cover-img"
      priority={priority}
    />
  </div>
);

export default Portrait;
