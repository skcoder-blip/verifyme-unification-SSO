import { SVGProps } from 'react';

const VerifiedIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={20}
    fill="none"
    {...props}
  >
    <path
      fill="currentColor"
      d="M6.95 13.55 12.6 7.9l-1.425-1.425L6.95 10.7l-2.1-2.1-1.425 1.425L6.95 13.55ZM8 20c-2.317-.583-4.229-1.913-5.737-3.988S.001 11.632 0 9.1V3l8-3 8 3v6.1c0 2.533-.754 4.838-2.262 6.913S10.318 19.417 8 20Zm0-2.1c1.733-.55 3.167-1.65 4.3-3.3S14 11.117 14 9.1V4.375l-6-2.25-6 2.25V9.1c0 2.017.567 3.85 1.7 5.5s2.567 2.75 4.3 3.3Z"
    />
  </svg>
);

export default VerifiedIcon;
