import { SVGProps } from 'react';
const Move = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    fill="none"
    {...props}
  >
    <path
      stroke="#fff"
      strokeLinejoin="round"
      strokeWidth={1.3}
      d="m2.333 1.75 10.208 5.542L7 7.875l-2.918 4.958L2.333 1.75Z"
    />
  </svg>
);
export default Move;
