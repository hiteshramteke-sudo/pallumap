import { CATEGORY_SVG_PATHS } from '../data/categoryIcons';

export default function CategoryIcon({ categoryId, size = 15, className = '' }) {
  const inner = CATEGORY_SVG_PATHS[categoryId] || CATEGORY_SVG_PATHS.manganese;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
