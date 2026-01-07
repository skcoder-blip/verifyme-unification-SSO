import SearchIcon from '@mui/icons-material/Search';
import {
  InputAdornment,
  styled,
  TextField,
  TextFieldProps,
} from '@mui/material';
import { forwardRef } from 'react';

const StyledTextField = styled(TextField, {
  shouldForwardProp: (prop) => prop !== 'inputVariant',
})<{ inputVariant?: 'regular' | 'search' }>(({ theme, inputVariant }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: inputVariant === 'search' ? '20px' : '4px',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.primary.dark,
    },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: '#FF999C',
    },
  },
  '& .MuiInputLabel-root': {
    position: 'relative',
    transform: 'none',
    marginBottom: theme.spacing(1),
  },
}));

interface InputProps extends Omit<TextFieldProps, 'variant'> {
  inputVariant?: 'regular' | 'search';
}

const Input = forwardRef<HTMLDivElement, InputProps>(
  ({ inputVariant = 'regular', InputProps, type = 'text', ...rest }, ref) => {
    const searchAdornment =
      inputVariant === 'search'
        ? {
            endAdornment: (
              <InputAdornment position="end">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }
        : {};

    return (
      <>
        <StyledTextField
          ref={ref}
          id="username"
          inputVariant={inputVariant}
          type={type}
          autoComplete="off"
          variant="outlined"
          fullWidth
          InputProps={{
            ...searchAdornment,
            ...InputProps,
          }}
          {...rest}
        />
      </>
    );
  }
);

Input.displayName = 'Input';

export default Input;
