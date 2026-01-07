import {
  Button as MuiButton,
  ButtonProps as MuiButtonProps,
  styled,
} from '@mui/material';
import { forwardRef } from 'react';

const StyledButton = styled(MuiButton)(({ theme }) => ({
  textTransform: 'none',
  borderRadius: '0.25rem',
  padding: '0.5rem 1rem',
  fontWeight: 600,
  fontSize: '14px',
  height: '2.25rem',
  '&.MuiButton-containedPrimary': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.background.default,
    '&:hover': {
      backgroundColor: theme.palette.hover.main,
    },
  },
  '&.MuiButton-containedSecondary': {
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.background.default,
    '&:hover': {
      backgroundColor: theme.palette.hover.main,
    },
  },
  '&.MuiButton-outlined': {
    borderColor: theme.palette.primary.main,
    color: theme.palette.primary.main,
  },
  '&.MuiButton-text': {
    color: theme.palette.grey[700],
  },
  '&.Mui-disabled': {
    opacity: 0.5,
  },
}));

const LinkButton = styled(StyledButton)(({ theme }) => ({
  padding: 0,
  minWidth: 'auto',
  color: theme.palette.primary.main,
  '&:hover': {
    textDecoration: 'underline',
    backgroundColor: 'transparent',
  },
}));

export interface ButtonProps extends Omit<MuiButtonProps, 'color' | 'variant'> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'link';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', children, ...props }, ref) => {
    if (variant === 'link') {
      return (
        <LinkButton ref={ref} {...props}>
          {children}
        </LinkButton>
      );
    }

    const muiVariant =
      variant === 'tertiary'
        ? 'text'
        : variant === 'secondary'
          ? 'outlined'
          : 'contained';
    const color = variant === 'secondary' ? 'secondary' : 'primary';

    return (
      <StyledButton ref={ref} variant={muiVariant} color={color} {...props}>
        {children}
      </StyledButton>
    );
  }
);

Button.displayName = 'Button';
