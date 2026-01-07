import { SVGProps } from 'react';

const FormulaIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={22}
    height={22}
    fill="none"
    {...props}
  >
    <path
      stroke="#777"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M1.5 11c0-4.478 0-6.718 1.391-8.109S6.521 1.5 11 1.5c4.478 0 6.718 0 8.109 1.391S20.5 6.521 20.5 11c0 4.478 0 6.718-1.391 8.109S15.479 20.5 11 20.5c-4.478 0-6.718 0-8.109-1.391S1.5 15.479 1.5 11Z"
    />
    <path
      stroke="#777"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="m4.5 11.5.475-.316c.473-.316.71-.474.938-.404.227.071.333.335.545.864L8 15.5l2.088-6.265c.44-1.32.66-1.98 1.184-2.357.524-.377 1.22-.378 2.611-.378H17.5M16 11l-1.5 1.5m0 0L13 14m1.5-1.5L16 14m-1.5-1.5L13 11"
    />
  </svg>
);
export default FormulaIcon;
