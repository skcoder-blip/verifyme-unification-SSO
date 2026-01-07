import { SVGProps } from 'react';

const HomeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    {...props}
  >
    <path
      fill="#555"
      d="m20.283 12.66-7.12-7.772a1.444 1.444 0 0 0-2.164 0l-7.232 7.82c-.3.324-.184.588.256.588h1.6v4.4a1.6 1.6 0 0 0 1.6 1.6h9.6a1.6 1.6 0 0 0 1.6-1.6v-4.432h1.6c.44-.012.556-.276.26-.604Zm-6.66 5.048v-4a.8.8 0 0 0-.8-.8h-1.6a.8.8 0 0 0-.8.8v4h-3.2v-6.2l4.308-4.8a.695.695 0 0 1 1.064 0l4.228 4.756v6.244h-3.2Z"
    />
  </svg>
);
export default HomeIcon;
