import { SVGProps } from 'react';

const AiIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={22}
    height={22}
    fill="none"
    {...props}
  >
    <path
      stroke="#66C"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M3 15.5a3 3 0 0 0 3 3 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 3 3 0 0 0 2.567-4.553 3.002 3.002 0 0 0 0-5.893A3 3 0 0 0 16 3.5a2.5 2.5 0 0 0-5 0 2.5 2.5 0 0 0-5 0 3 3 0 0 0-2.567 4.553 3.001 3.001 0 0 0 0 5.893A3 3 0 0 0 3 15.5Z"
    />
    <path
      stroke="#66C"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="m6.5 13.5 1.842-5.526a.694.694 0 0 1 1.316 0L11.5 13.5m3-6v6m-7-2h3"
    />
  </svg>
);
export default AiIcon;
