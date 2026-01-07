import 'react-day-picker/dist/style.css';

import { ClickAwayListener } from '@mui/base';
import Box from '@mui/material/Box';
import Popper from '@mui/material/Popper';
import TextField from '@mui/material/TextField';
import { endOfDay, format, startOfDay } from 'date-fns';
import { useRef, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { DayPicker } from 'react-day-picker';
import styles from './Daypicker.module.css';

import { Button } from '../button';
import { IconButton, Typography } from '@mui/material';
import TodayIcon from '@mui/icons-material/Today';

const DatePickerRangeFooter = ({ range }: { range: DateRange | undefined }) => {
  let Footer = (
    <Typography variant="subtitle2" color="grey">
      Please pick the first day.
    </Typography>
  );
  if (range?.from) {
    if (!range.to) {
      Footer = (
        <Typography variant="caption" color="grey">
          {format(range.from, 'PPP')}
        </Typography>
      );
    } else if (range.to) {
      Footer = (
        <Typography variant="caption" color="grey">
          {format(range.from, 'PPP')}–{format(range.to, 'PPP')}
        </Typography>
      );
    }
  }
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-evenly',
      }}
    >
      {Footer}
    </Box>
  );
};

type Props = {
  label: string;
  size?: 'medium' | 'small';
  dateValue: { startDate: string; endDate: string };
  onDateChange: (value: { startDate: string; endDate: string }) => void;
};

const RangeDatePicker = ({ label, size, dateValue, onDateChange }: Props) => {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const dateBtnRef = useRef(null);
  const [openDateFilter, setOpenDateFilter] = useState(false);

  const handleApplyFilter = () => {
    onDateChange({
      startDate: dateRange
        ? format(startOfDay(dateRange.from as Date), "yyyy-MM-dd'T'HH:mm:ss'Z'")
        : format(new Date(), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      endDate: dateRange
        ? format(endOfDay(dateRange.to as Date), "yyyy-MM-dd'T'HH:mm:ss'Z'")
        : format(new Date(), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
    });
  };

  const handleClearFilter = () => {
    setDateRange(undefined);
    onDateChange({
      startDate: '',
      endDate: '',
    });
  };

  return (
    <div>
      <TextField
        size={size ? size : 'small'}
        label={label.toUpperCase()}
        InputLabelProps={{
          shrink: false,
          sx: {
            marginTop: '2px',
            fontSize: '12px',
            fontWeight: '600',
            '&::after': {
              content: '" |"',
              fontWeight: 'normal',
            },
          },
        }}
        value={
          dateValue.startDate && dateValue.endDate
            ? `${
                format(new Date(dateValue.startDate), 'dd-MMM-yy') +
                ' to ' +
                format(
                  new Date(dateValue.endDate).setDate(
                    new Date(dateValue.endDate).getDate() - 1
                  ),
                  'dd-MMM-yy'
                )
              }`
            : ''
        }
        sx={{
          '& .MuiInputBase-input': {
            marginLeft: `${label.length * 9}px`,
            width: 'fit-content',
          },
          '& .MuiInputBase-root': {
            width: 'fit-content',
          },
        }}
        InputProps={{
          endAdornment: (
            <IconButton
              ref={dateBtnRef}
              onClick={() => {
                setOpenDateFilter(!openDateFilter);
                setAnchorEl(dateBtnRef.current);
              }}
            >
              <TodayIcon />
            </IconButton>
          ),
        }}
      />
      <Popper
        id="date-filter-popper"
        open={openDateFilter}
        anchorEl={anchorEl}
        sx={() => ({
          zIndex: 100,
        })}
        modifiers={[
          {
            name: 'arrow',
            enabled: true,
          },
        ]}
      >
        <ClickAwayListener
          onClickAway={() => {
            setAnchorEl(null);
            setOpenDateFilter(false);
          }}
        >
          <Box
            sx={(theme) => ({
              p: 2,
              bgcolor: 'background.paper',
              '& .MuiBox-root .rdp': {
                '--rdp-cell-size': '30px',
              },
              borderRadius: 0.75,
              mt: 0.75,
              boxShadow: theme.shadows[10],
            })}
          >
            <Box>
              <DayPicker
                mode="range"
                selected={dateRange}
                modifiersClassNames={{
                  range_start: styles.rangeStart,
                  range_end: styles.rangeEnd,
                  range_middle: styles.rangeMiddle,
                }}
                disabled={{
                  after: new Date(),
                }}
                onSelect={setDateRange}
                footer={<DatePickerRangeFooter range={dateRange} />}
              />
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 1,
                mx: 1,
                my: 1,
              }}
            >
              <Button
                variant="secondary"
                size="small"
                sx={{
                  verticalAlign: 'text-top',
                  '& .MuiBox-root .css-9kun0e-MuiButtonBase-root-MuiButton-root-MuiLoadingButton-root':
                    {
                      fontSize: '2rem',
                      padding: 0,
                    },
                }}
                onClick={handleClearFilter}
              >
                Clear
              </Button>
              <Button
                variant="primary"
                size="small"
                sx={{
                  verticalAlign: 'text-top',
                }}
                onClick={() => {
                  handleApplyFilter();
                  setOpenDateFilter(false);
                }}
              >
                Apply
              </Button>
            </Box>
          </Box>
        </ClickAwayListener>
      </Popper>
    </div>
  );
};

export default RangeDatePicker;
