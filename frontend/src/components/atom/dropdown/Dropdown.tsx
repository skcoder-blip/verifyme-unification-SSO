import { Box, Chip, MenuItem, Select, SelectChangeEvent } from '@mui/material';
import { styled } from '@mui/material/styles';
import React from 'react';

// Define the option interface
interface Option {
  value: string;
  label: string;
}

// Define the props interface for the component
interface MultiSelectDropdownProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
}

const StyledSelect = styled(Select)(({ theme }) => ({
  '& .MuiSelect-select': {
    padding: '8px 12px',
    fontSize: theme.typography.body1.fontSize,
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.grey[400],
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
  },
}));

const StyledChip = styled(Chip)(({ theme }) => ({
  margin: '2px',
  height: '24px',
  borderRadius: '12px',
  fontSize: theme.typography.body2.fontSize,
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.common.white,
  '& .MuiChip-deleteIcon': {
    color: theme.palette.common.white,
    '&:hover': {
      color: theme.palette.grey[300],
    },
  },
}));

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder,
}) => {
  const handleChange = (event: SelectChangeEvent<string[]>) => {
    const selectedValues = event.target.value;
    onChange(
      typeof selectedValues === 'string'
        ? selectedValues.split(',')
        : selectedValues
    );
  };

  const handleDelete = (valueToDelete: string) => {
    onChange(value.filter((v) => v !== valueToDelete));
  };

  return (
    <StyledSelect
      multiple
      value={value}
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //   @ts-ignore
      onChange={handleChange}
      renderValue={(selected) => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {(selected as string[]).map((value) => (
            <StyledChip
              key={value}
              label={
                options.find((option) => option.value === value)?.label || value
              }
              onDelete={() => handleDelete(value)}
              onMouseDown={(event) => {
                event.stopPropagation();
              }}
            />
          ))}
        </Box>
      )}
      displayEmpty
      placeholder={placeholder}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </StyledSelect>
  );
};

export default MultiSelectDropdown;
