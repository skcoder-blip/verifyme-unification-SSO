import { SVGProps } from 'react';

interface BoundingBoxProps extends SVGProps<SVGSVGElement> {
  customColor?: string;
}

const BoundingBox = (props: BoundingBoxProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={14}
      height={14}
      fill="none"
      {...props}
    >
      <path
        fill={props.customColor}
        d="M11 4a1 1 0 0 0 1-1V1a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v.5H4V1a1 1 0 0 0-1-1H1a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h.5v4H1a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-.5h4v.5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-.5V4h.5ZM9 1h2v2H9V1ZM1 1h2v2H1V1Zm2 10H1V9h2v2Zm8 0H9V9h2v2ZM9.5 8H9a1 1 0 0 0-1 1v.5H4V9a1 1 0 0 0-1-1h-.5V4H3a1 1 0 0 0 1-1v-.5h4V3a1 1 0 0 0 1 1h.5v4Z"
      />
    </svg>
  );
};
export default BoundingBox;
