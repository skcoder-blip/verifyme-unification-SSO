import {
  FormControlLabel,
  Checkbox as MuiCheckbox,
  CheckboxProps as MuiCheckboxProps,
} from '@mui/material';
import React, { forwardRef } from 'react';

interface CheckboxProps extends Omit<MuiCheckboxProps, 'checked'> {
  label?: string;
  checked?: boolean;
  onChange?: (
    event: React.ChangeEvent<HTMLInputElement>,
    checked: boolean
  ) => void;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, checked, onChange, ...props }, ref) => {
    return (
      <FormControlLabel
        control={
          <MuiCheckbox
            checked={checked}
            onChange={onChange}
            inputRef={ref}
            {...props}
          />
        }
        label={label}
      />
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
