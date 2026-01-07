import React from 'react';
import {
  MenuItem,
  TextField,
  Box,
  Checkbox,
  InputAdornment,
  styled,
  Chip,
  TextFieldProps,
  IconButton,
} from '@mui/material';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import SearchIcon from '@mui/icons-material/Search';
import { ClearIcon } from '@mui/x-date-pickers/icons';
import { OptionT } from '../../../types';
import { themeConfig } from '../../../theme';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

interface CustomFilterProps {
  multiple?: boolean;
  placeholder?: string;
  label?: string;
  labelType?: 'inline' | 'topline';
  size?: 'small' | 'medium';
  searchField?: boolean;
  defaultValue?: OptionT[] | OptionT;
  options: OptionT[];
  onChange?: (
    event: React.SyntheticEvent,
    value: OptionT[] | OptionT | null
  ) => OptionT | OptionT[] | void;
  displayOverride?: string;
}

type SelectFilterProps = CustomFilterProps & Omit<TextFieldProps, 'onChange'>;

const StyledChip = styled(Chip)(({ theme }) => ({
  backgroundColor: theme.palette.grey.A400,
  color: theme.palette.common.black,
  margin: '3px',
  '& .MuiChip-deleteIcon': {
    color: theme.palette.primary.main,
  },
  '&.MuiChip-root': {
    borderRadius: '3px',
  },
}));

export const SelectFilter: React.FC<SelectFilterProps> = ({
  multiple,
  onChange,
  label,
  placeholder,
  size,
  searchField,
  defaultValue,
  options,
  displayOverride,
  ...props
}) => {
  const defaultSelected = multiple
    ? Array.isArray(defaultValue) && defaultValue
    : (defaultValue as OptionT);

  const [chipLimit, setChipLimit] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState('');
  const [selectedOption, setSelectedOption] = React.useState<
    OptionT[] | OptionT | null
  >(multiple ? defaultSelected || [] : defaultSelected || null);
  const [displayLabel, setDisplayLabel] = React.useState<string | undefined>(
    displayOverride
  );

  const containerRef = React.useRef<HTMLDivElement>(null);
  const chipRef = React.useRef<HTMLDivElement>(null);
  const labelRef = React.useRef<HTMLLabelElement>(null);
  const textFieldRef = React.useRef<HTMLDivElement>(null);

  const [hoveredOptionId, setHoveredOptionId] = React.useState<string | undefined>(
    undefined
  );
  const [expandedOptionId, setExpandedOptionId] = React.useState<
    string | undefined
  >(undefined);
  const [submenuAnchorRect, setSubmenuAnchorRect] = React.useState<
    DOMRect | undefined
  >(undefined);
  const hideTimerRef = React.useRef<number | null>(null);

  const scheduleHideSubmenu = React.useCallback(() => {
    if (expandedOptionId) return;
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    hideTimerRef.current = window.setTimeout(() => {
      setHoveredOptionId(undefined);
      setSubmenuAnchorRect(undefined);
    }, 200);
  }, [expandedOptionId]);

  const cancelHideSubmenu = React.useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    const calculateChipLimit = () => {
      if (containerRef.current && textFieldRef.current?.offsetWidth) {
        const containerWidth = containerRef.current.offsetWidth;
        const lableWidth = labelRef.current?.offsetWidth;
        const textfieldWidth = textFieldRef.current?.offsetWidth;

        const selectedOptionLength = Array.isArray(selectedOption)
          ? selectedOption.length
          : 1;

        const usableWidth =
          textfieldWidth - (lableWidth ? lableWidth + 200 : 0);
        if (containerWidth + 100 > usableWidth) {
          setChipLimit(1);
          console.log('chip limit', selectedOptionLength - 1);
        } else {
          setChipLimit(2);
        }
      }
    };

    calculateChipLimit();
    console.log('CHip limit', chipLimit);

    window.addEventListener('resize', calculateChipLimit);

    return () => {
      window.removeEventListener('resize', calculateChipLimit);
    };
  }, [selectedOption]);

  const calMarginFromLabel = (label: string | undefined) => {
    const margin =
      label && label.length > 4
        ? label.length * (multiple ? 11 : 11)
        : label && label.length * (multiple ? 14 : 11);
    return `${margin}px`;
  };

  const handleSelectChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value as string;
    const selectedOptionObj = options.find((option) => option.value === value);

    if (!multiple) {
      setDisplayLabel(undefined);
      setSelectedOption(selectedOptionObj || null);

      if (onChange) {
        onChange(event, selectedOptionObj || null);
      }
    } else {
      setSelectedOption((prevSelectedOption) => {
        const updatedOptions = Array.isArray(prevSelectedOption)
          ? [...prevSelectedOption]
          : [];
        const optionIndex = updatedOptions.findIndex(
          (option) => option.id === selectedOptionObj?.id
        );

        if (optionIndex === -1) {
          if (selectedOptionObj) updatedOptions.push(selectedOptionObj);
        } else {
          updatedOptions.splice(optionIndex, 1);
        }

        if (onChange) {
          const manipulatedOptions: OptionT[] = onChange(
            event,
            updatedOptions
          ) as OptionT[];
          return Array.isArray(manipulatedOptions)
            ? manipulatedOptions
            : updatedOptions;
        }

        return updatedOptions;
      });
    }
  };

  // const handleDropdownToggle = () => {
  //   setOpen((prevOpen) => !prevOpen);
  // };

  const handleBlur = (
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      //setOpen(false);
    }
  };

  const sortedOptions = React.useMemo(() => {
    const selectedOptions = Array.isArray(selectedOption)
      ? selectedOption
      : selectedOption
        ? [selectedOption]
        : [];

    const unselectedOptions = options.filter(
      (option) => !selectedOptions.some((selected) => selected.id === option.id)
    );

    return [
      ...selectedOptions.sort((a, b) => a.value.localeCompare(b.value)),
      ...unselectedOptions.sort((a, b) => a.value.localeCompare(b.value)),
    ];
  }, [options, selectedOption]);

  return (
    <TextField
      ref={textFieldRef}
      select={true}
      size={size ? size : 'small'}
      label={label?.toLocaleUpperCase()}
      value={multiple ? '' : (selectedOption as OptionT)?.value || ''}
      onChange={handleSelectChange}
      InputLabelProps={{
        ref: labelRef,
        shrink: label ? false : true,
        sx: {
          fontWeight: '600',
          '&::after': {
            content: '" |"',
            fontWeight: 'normal',
          },
        },
      }}
      InputProps={{
        ...(multiple && {
          startAdornment: (
            <InputAdornment
              ref={containerRef}
              position="start"
              sx={{
                marginLeft: calMarginFromLabel(label),
                marginRight: 0,
              }}
            >
              <Box display="flex" alignItems="center">
                {Array.isArray(selectedOption) &&
                  selectedOption.length > 0 &&
                  selectedOption.length &&
                  selectedOption.slice(0, chipLimit).map((chip, index) => (
                    <StyledChip
                      key={index}
                      label={chip.label}
                      onDelete={(event) => {
                        setSelectedOption((prevSelectedOptions) => {
                          const updatedOptions = Array.isArray(
                            prevSelectedOptions
                          )
                            ? [...prevSelectedOptions]
                            : [];
                          const chipIndex = updatedOptions.findIndex(
                            (option) => option.id === chip.id
                          );
                          if (chipIndex !== -1) {
                            updatedOptions.splice(chipIndex, 1);
                          }

                          if (onChange) {
                            onChange(event, updatedOptions);
                          }

                          return updatedOptions;
                        });
                      }}
                      deleteIcon={<ClearIcon fontSize="medium" />}
                      ref={chipRef}
                      size={size ? size : 'small'}
                    />
                  ))}
                {Array.isArray(selectedOption) &&
                  selectedOption.length > chipLimit && <span>...</span>}
              </Box>
            </InputAdornment>
          ),
        }),
      }}
      SelectProps={{
        ...(placeholder?.length &&
          (selectedOption === null ||
            (Array.isArray(selectedOption) && selectedOption.length === 0)) && {
            displayEmpty: true,
            renderValue: () => (
              <span style={{ color: themeConfig.TEXT_SECONDARY_COLOR }}>
                {placeholder}
              </span>
            ),
          }),
        ...(displayLabel && {
          renderValue: () => (
            <span style={{ color: themeConfig.TEXT_PRIMARY_COLOR }}>
              {displayLabel}
            </span>
          ),
        }),
      }}
      sx={{
        '& .MuiInputBase-input': {
          marginLeft: calMarginFromLabel(label),
        },
        '& .MuiSelect-select span::before': {
          content: "'-- Select --'",
        },
        minWidth: '30em',
      }}
      onBlur={handleBlur}
      {...props}
    >
      <Box>
        {searchField && (
          <MenuItem
            id="search"
            value={''}
            sx={{ padding: 0 }}
            onClick={(event) => event.stopPropagation()}
          >
            <TextField
              size={size ? size : 'small'}
              fullWidth
              placeholder="Search"
              onChange={(event) => setSearchInput(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </MenuItem>
        )}
      </Box>
      {sortedOptions
        .filter((value) => value.value.includes(searchInput))
        .flatMap((option) => (
          <MenuItem
            value={option.value}
            key={option.id}
            disabled={option.disabled ? option.disabled : false}
            onClick={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={(e) => {
              if ((option as OptionT).dropdownOptions && (option as OptionT).dropdownOptions!.length) {
                cancelHideSubmenu();
                setHoveredOptionId(option.id);
                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                setSubmenuAnchorRect(rect);
              } else {
                setHoveredOptionId(undefined);
                setSubmenuAnchorRect(undefined);
              }
            }}
            onMouseLeave={scheduleHideSubmenu}
          >
            {multiple && (
              <Checkbox
                icon={<CheckBoxOutlineBlankIcon fontSize="inherit" />}
                checkedIcon={<CheckBoxIcon fontSize="inherit" />}
                checked={(selectedOption as OptionT[]).some(
                  (selected) => selected.id === option.id
                )}
                style={{ marginRight: 8 }}
              />
            )}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                gap: 1,
              }}
            >
              <span>{option.label}</span>
              {(option as OptionT).dropdownOptions && (
                <IconButton
                  size="small"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const parent =
                      (event.currentTarget.closest('li') as HTMLElement) ??
                      (event.currentTarget.parentElement as HTMLElement);
                    if (parent) {
                      setSubmenuAnchorRect(parent.getBoundingClientRect());
                    }
                    cancelHideSubmenu();
                    setExpandedOptionId((prev) => {
                      const next = prev === option.id ? undefined : option.id;
                      if (next) {
                        setHoveredOptionId(option.id);
                      } else {
                        setHoveredOptionId(undefined);
                        setSubmenuAnchorRect(undefined);
                      }
                      return next;
                    });
                  }}
                  sx={{
                    ml: 'auto',
                    transition: 'transform 0.1s ease',
                    transform:
                      expandedOptionId === option.id ? 'rotate(90deg)' : 'none',
                  }}
                >
                  <KeyboardArrowRightIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
            {(hoveredOptionId === option.id || expandedOptionId === option.id) &&
              (option as OptionT).dropdownOptions && (
              <Box
                sx={{
                  position: 'fixed',
                  top: submenuAnchorRect ? submenuAnchorRect.top : 0,
                  left: submenuAnchorRect ? submenuAnchorRect.right + 8 : 0,
                  backgroundColor: 'background.paper',
                  boxShadow: 3,
                  borderRadius: 1,
                  zIndex: 1500,
                  minWidth: 180,
                }}
                onMouseEnter={() => {
                  cancelHideSubmenu();
                  setHoveredOptionId(option.id);
                }}
                onMouseLeave={() => {
                  if (expandedOptionId !== option.id) {
                    scheduleHideSubmenu();
                  }
                }}
              >
                <Box sx={{ py: 0.5 }}>
                  {(option as OptionT).dropdownOptions!.map((sub) => (
                    <MenuItem
                      key={`${option.id}-${sub}`}
                      value={sub}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        // Select the parent option and pass chosen sub-option back via onChange
                        const enriched = { ...(option as any), selectedDropdownOption: sub };
                        if (!multiple) {
                          // Keep underlying selection to the parent option, show custom label
                          setSelectedOption(option as any);
                          setDisplayLabel(sub);
                          if (onChange) onChange(event as any, enriched as any);
                          setExpandedOptionId(undefined);
                          setHoveredOptionId(undefined);
                          setSubmenuAnchorRect(undefined);
                        } else {
                          // For multi-select, append the parent option
                          setSelectedOption((prev) => {
                            const updated = Array.isArray(prev) ? [...prev] : [];
                            if (!updated.some((o) => (o as any).id === option.id)) {
                              updated.push(option as any);
                            }
                            if (onChange) onChange(event as any, updated as any);
                            return updated;
                          });
                          setExpandedOptionId(undefined);
                          setHoveredOptionId(undefined);
                          setSubmenuAnchorRect(undefined);
                        }
                        setHoveredOptionId(undefined);
                      }}
                    >
                      {sub}
                    </MenuItem>
                  ))}
                </Box>
              </Box>
            )}
          </MenuItem>
        ))}
    </TextField>
  );
};

export default SelectFilter;
