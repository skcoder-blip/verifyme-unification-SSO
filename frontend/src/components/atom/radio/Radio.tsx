import {
  FormControlLabel,
  Radio as MuiRadio,
  RadioProps,
  styled,
} from '@mui/material';

interface CustomRadioProps extends RadioProps {
  label: string;
}

const StyledRadio = styled(MuiRadio)(({ theme }) => ({
  '&': {
    padding: 0,
    marginRight: 8,
  },
  '& .MuiSvgIcon-root': {
    fontSize: 16,
    color: theme.palette.primary.main,
  },
  '&.Mui-checked': {
    color: theme.palette.common.white,
  },
  '&.Mui-checked .MuiSvgIcon-root': {
    borderRadius: '50%',
    background: theme.palette.primary.main,
    '& path': {
      fill: 'white',
      transform: 'scale(1)',
      transformOrigin: 'center',
    },
  },
}));

const StyledFormControlLabel = styled(FormControlLabel)(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    fontSize: '14px',
    color: theme.palette.common.black,
    marginLeft: '8px',
  },
}));

const Radio: React.FC<CustomRadioProps> = ({ label, ...props }) => {
  return (
    <StyledFormControlLabel
      control={<StyledRadio {...props} />}
      label={label}
    />
  );
};

export default Radio;
