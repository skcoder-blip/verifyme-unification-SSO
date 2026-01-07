import { SVGProps } from 'react';

const LeftArrowIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    {...props}
  >
    <path
      fill="#8D8D8D"
      fillRule="evenodd"
      d="M15.934 12.05c0 .016-.003.029-.004.044a.79.79 0 0 1-.23.523l-.002.003-5.647 5.647a.8.8 0 0 1-1.135.003l-.282-.283a.802.802 0 0 1 .002-1.134l4.802-4.801-4.8-4.801a.802.802 0 0 1-.004-1.135l.283-.283a.802.802 0 0 1 1.134.004l5.367 5.366.283.283c.15.15.226.345.23.543 0 .008.003.015.003.022Z"
      clipRule="evenodd"
    />
  </svg>
);
export default LeftArrowIcon;
