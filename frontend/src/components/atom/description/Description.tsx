import { forwardRef } from 'react';
import TextField, { TextFieldProps } from '@mui/material/TextField';

const Description = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ placeholder, ...props }, ref) => {
    return (
      <TextField
        sx={{
          width: '339px',
          height: '146px',
        }}
        ref={ref}
        placeholder={placeholder}
        multiline
        rows={4}
        {...props}
      />
    );
  }
);

Description.displayName = 'Description';

export default Description;
