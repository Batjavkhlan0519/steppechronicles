/**
 * Тамганы тэмдэг — улаан тамга дээр сийлсэн гэр: дээвэр, тооно, хаалга.
 * Ганц өнгөтэй, жижиг хэмжээнд ч уншигдана.
 */
export default function SealMark({ className = '', size = 24 }) {
  return (
    <svg className={`seal-mark ${className}`} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="3" className="seal-bg" />
      {/* Дээвэр (унь) ба хана */}
      <path d="M6.5 23.5 V17.2 Q16 9.2 25.5 17.2 V23.5" className="seal-cut" />
      {/* Тооно */}
      <circle cx="16" cy="11.4" r="1.9" className="seal-cut" />
      {/* Хананы дээд зураас */}
      <path d="M6.5 17.2 H25.5" className="seal-cut seal-thin" />
      {/* Хаалга */}
      <path d="M13.9 23.5 V19.4 H18.1 V23.5" className="seal-cut" />
      {/* Газар */}
      <path d="M4.5 23.5 H27.5" className="seal-cut" />
    </svg>
  );
}
