import React from 'react';
import {
  DatePicker as MuiDatePicker,
  DatePickerProps,
} from '@mui/x-date-pickers/DatePicker';
import { TextField, Popper } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
//import {AdapterDateFns} from  '@mui/x-date-pickers/AdapterDateFns'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';

interface CustomDatePickerProps extends Omit<DatePickerProps<Dayjs>, ''> {
  label: string;
  size?: 'small' | 'medium';
}

const DatePicker: React.FC<CustomDatePickerProps> = ({
  label,
  size,
  ...props
}) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <MuiDatePicker
        {...props}
        slots={{
          textField: (params) => (
            <TextField
              {...params}
              size={size ? size : 'small'}
              InputLabelProps={{
                shrink: false,
                sx: {
                  fontWeight: '600',
                  '&::after': {
                    content: '" |"',
                    fontWeight: 'normal',
                  },
                },
              }}
              sx={{
                '& .MuiInputBase-input': {
                  marginLeft: `${label.length * 9.5}px`,
                  width: 'fit-content',
                },
                '& .MuiInputBase-root': {
                  width: 'fit-content',
                },
              }}
            />
          ),
          popper: (props) => (
            <Popper {...props} sx={{ zIndex: 10 }} placement="bottom-start" />
          ),
        }}
        label={label.toUpperCase()}
      />
    </LocalizationProvider>
  );
};

export default DatePicker;
