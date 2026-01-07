import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Autocomplete, { AutocompleteProps } from '@mui/material/Autocomplete';
import MenuItem from '@mui/material/MenuItem';
import { Box, Checkbox, InputAdornment, Paper, styled } from '@mui/material';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import ClearIcon from '@mui/icons-material/Clear';
import Input from '../input/Input';

// Define the type for option objects
interface Option {
  label: string;
  id?: string;
}

interface FilterProps
  extends Omit<
    AutocompleteProps<Option, boolean, boolean, false>,
    'renderInput'
  > {
  options: Option[];
  label?: string;
  defaultInputValue?: Option[] | Option;
  labelType?: 'inline' | 'top';
  searchField?: boolean;
  placeholder?: string;
  onChange?: (
    event: React.SyntheticEvent,
    value: Option[] | Option | null
  ) => void;
  size?: 'small' | 'medium';
  error?: boolean;
  helperText?: string | undefined;
}

const StyledChip = styled(Chip)(({ theme }) => ({
  backgroundColor: theme.palette.grey.A400,
  color: theme.palette.common.black,
  '& .MuiChip-deleteIcon': {
    color: theme.palette.primary.main,
  },
  '&.MuiChip-root': {
    borderRadius: 'inherit',
  },
}));

const StyledTextField = styled(TextField)(() => ({
  '&.MuiInputBase-input': {
    paddingLeft: '60px',
  },
  '&.MuiAutocomplete-inputRoot': {
    paddingLeft: '60px',
  },
}));

const Filter: React.FC<FilterProps> = ({
  options,
  label,
  searchField,
  defaultInputValue,
  size,
  multiple,
  placeholder,
  onChange,
  error,
  helperText,
  ...autocompleteProps
}) => {
  options.sort((a, b) => (a.label > b.label ? 1 : -1));
  const [inputValue, setInputValue] = useState<string>('');

  const initialValue = multiple
    ? defaultInputValue || []
    : defaultInputValue || null;

  const [selectedOption, setSelectedOption] = useState<
    Option[] | Option | null
  >(multiple ? [] : null);
  const [searchValue, setSearchValue] = useState('');

  const handleInputChange = (_: React.SyntheticEvent, value: string) => {
    setInputValue(value);
  };

  const handleChange = (
    event: React.SyntheticEvent,
    value: Option[] | Option | null
  ) => {
    setSelectedOption(value);
    if (onChange) {
      onChange(event, value);
    }
  };

  const handleDelete = (valueToDelete: Option) => {
    if (multiple && Array.isArray(selectedOption)) {
      const newValue = selectedOption.filter(
        (option) => option.id !== valueToDelete.id
      );
      setSelectedOption(newValue);
      if (onChange) {
        onChange(null as never, newValue);
      }
    }
  };

  const calculateLeftPadding = (str: string) => {
    const paddingPerChar = 12;
    return str.length * paddingPerChar;
  };

  React.useEffect(() => {
    if (Array.isArray(initialValue) && initialValue.length) {
      setSelectedOption(initialValue);
    }
  }, [initialValue]);

  return (
    <React.Fragment>
      <Autocomplete
        multiple={multiple}
        value={selectedOption}
        onChange={handleChange}
        disableClearable
        freeSolo={false}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        options={[...options]}
        size={size ? size : 'small'}
        isOptionEqualToValue={(options, value) => options.id === value.id}
        renderTags={(value, getTagProps) =>
          (value as Option[]).map((option, index) => (
            <StyledChip
              sx={{
                position: 'relative',
                left: label ? Number(`${calculateLeftPadding(label)}`) : 0,
              }}
              size={size ? size : 'small'}
              label={option.label}
              deleteIcon={<ClearIcon fontSize="medium" />}
              {...getTagProps({ index })}
              onMouseDown={(event) => {
                event.stopPropagation();
              }}
              key={option.id}
              onDelete={() => handleDelete(option)}
            />
          ))
        }
        renderInput={(params) => (
          <StyledTextField
            {...params}
            label={
              label
                ? label.toUpperCase()
                : placeholder &&
                    !(
                      selectedOption &&
                      selectedOption !== null &&
                      ((Array.isArray(selectedOption) &&
                        (selectedOption as Option[]).length > 0) ||
                        (selectedOption as Option)?.id)
                    ) &&
                    !inputValue.length
                  ? placeholder
                  : false
            }
            InputLabelProps={
              label
                ? {
                    shrink: false,
                    sx: {
                      fontWeight: '600',
                      '&::after': {
                        content: '" |"',
                        fontWeight: 'normal',
                      },
                    },
                  }
                : { shrink: false }
            }
            variant="outlined"
            error={error}
            helperText={helperText}
          />
        )}
        renderOption={(props, option) => (
          <MenuItem {...props} key={option.id}>
            {multiple && (
              <Checkbox
                icon={<CheckBoxOutlineBlankIcon fontSize="inherit" />}
                checkedIcon={<CheckBoxIcon fontSize="inherit" />}
                checked={(selectedOption as Option[]).some(
                  (selected) => selected.id === option.id
                )}
                style={{ marginRight: 8 }}
              />
            )}
            {option.label}
          </MenuItem>
        )}
        PaperComponent={({ children }) => (
          <Paper>
            {searchField && (
              <Box
                sx={{
                  paddingTop: '3px',
                  paddingLeft: '3px',
                  paddingRight: '3px',
                }}
              >
                <Input
                  fullWidth
                  placeholder="Search options"
                  onKeyDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    e.stopPropagation();
                    setSearchValue(e.target.value);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start"></InputAdornment>
                    ),
                  }}
                  value={searchValue}
                  inputVariant="search"
                  size="small"
                />
              </Box>
            )}
            {children}
          </Paper>
        )}
        {...autocompleteProps}
      />
    </React.Fragment>
  );
};

export default Filter;
