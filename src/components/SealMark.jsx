/**
 * Тамганы тэмдэг — сийлсэн тамга дээр тал нутгийн тэнгэрийн хаяа:
 * уулын нуруу ба нар. Ганц өнгөтэй, жижиг хэмжээнд ч уншигдана.
 */
export default function SealMark({ className = '', size = 22 }) {
  return (
    <svg className={`seal-mark ${className}`} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="3" className="seal-bg" />
      <rect x="3.6" y="3.6" width="24.8" height="24.8" rx="1.6" className="seal-cut seal-frame" />
      <circle cx="21" cy="11.4" r="3" className="seal-cut-fill" />
      <path d="M6.2 23.4 L11.6 15.6 L14.6 19.4 L18.4 13.8 L25.8 23.4" className="seal-cut seal-ridge" />
      <path d="M6.2 25.6 H25.8" className="seal-cut" />
    </svg>
  );
}
