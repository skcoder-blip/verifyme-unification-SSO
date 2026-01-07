import { SVGProps } from 'react';
const Calendar = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={13}
    height={14}
    fill="none"
    {...props}
  >
    <path
      fill="#333"
      d="M11.2 1.4h-.7V0H9.1v1.4H3.5V0H2.1v1.4h-.7C.623 1.4.007 2.03.007 2.8L0 12.6c0 .77.623 1.4 1.4 1.4h9.8c.77 0 1.4-.63 1.4-1.4V2.8c0-.77-.63-1.4-1.4-1.4Zm0 11.2H1.4v-7h9.8v7Zm0-8.4H1.4V2.8h9.8v1.4Zm-7 4.2H2.8V7h1.4v1.4Zm2.8 0H5.6V7H7v1.4Zm2.8 0H8.4V7h1.4v1.4Zm-5.6 2.8H2.8V9.8h1.4v1.4Zm2.8 0H5.6V9.8H7v1.4Zm2.8 0H8.4V9.8h1.4v1.4Z"
    />
  </svg>
);
export default Calendar;
