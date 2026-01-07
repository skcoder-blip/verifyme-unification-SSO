import { SVGProps } from 'react';
const Upload = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={25}
    height={24}
    fill="none"
    {...props}
  >
    <path
      fill="#555"
      fillRule="evenodd"
      d="m12.5 6 4.12 4.137h-2.526v3.6h-3.188v-3.6H8.38L12.5 6Zm-6.375 5.737c-.88 0-1.09-.507-.467-1.131l5.715-5.737a1.59 1.59 0 0 1 2.254 0l5.715 5.737c.622.624.413 1.131-.467 1.131h-3.188v2c0 .883-.713 1.6-1.593 1.6h-3.188c-.88 0-1.593-.716-1.593-1.6v-2H6.125ZM5.3 18.8c0-.442.372-.8.83-.8h12.74c.458 0 .83.358.83.8 0 .442-.372.8-.83.8H6.13c-.458 0-.83-.358-.83-.8Z"
      clipRule="evenodd"
    />
  </svg>
);
export default Upload;
