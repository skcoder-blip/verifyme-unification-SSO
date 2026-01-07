import { ReactElement } from 'react';

import { styled } from '@mui/material/styles';
import { Tooltip as MuiToolTip } from '@mui/material';
import { TooltipProps, tooltipClasses } from '@mui/material/Tooltip';

const StyledToolTip = styled(({ className, ...props }: TooltipProps) => (
  <MuiToolTip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
}));

const Tooltip = ({
  children,
  title,
  placement,
}: {
  children: ReactElement;
  title: string;
  placement: TooltipProps['placement'];
}) => {
  return (
    <StyledToolTip title={title} arrow placement={placement}>
      {children}
    </StyledToolTip>
  );
};

export default Tooltip;
