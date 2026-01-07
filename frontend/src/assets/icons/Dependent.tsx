import { SVGProps } from 'react';

const DependentIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    {...props}
  >
    <g fill="currentColor" clipPath="url(#a)">
      <path d="M9.126.64a1.75 1.75 0 0 1 1.75 0l8.25 4.762c.103.06.199.129.286.206a.75.75 0 0 1 .554.96c.023.114.035.23.035.35v3.332a.75.75 0 1 1-1.5 0V7.64l-7.75 4.474V22.36a.75.75 0 0 1-1.125.65l-8.75-5.052a1.75 1.75 0 0 1-.875-1.515V6.917c0-.12.012-.236.035-.35a.75.75 0 0 1 .554-.96c.089-.078.184-.146.286-.205L9.126.64Zm.875 10.173 7.75-4.474-7.625-4.402a.25.25 0 0 0-.25 0L2.251 6.34l7.75 4.473Zm-8.5-3.175v8.803c0 .09.048.172.125.216l7.625 4.402v-8.947l-7.75-4.474Z" />
      <path d="m21.347 17.5-2.894-2.702a.75.75 0 1 1 1.023-1.096l4.286 4a.75.75 0 0 1 0 1.096l-4.286 4a.75.75 0 1 1-1.023-1.096L21.347 19h-6.633a.75.75 0 1 1 0-1.5h6.633Z" />
    </g>
    <defs>
      <clipPath id="a">
        <path fill="currentColor" d="M0 0h24v24H0z" />
      </clipPath>
    </defs>
  </svg>
);
export default DependentIcon;
