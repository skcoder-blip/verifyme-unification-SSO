import Modal from '@mui/material/Modal';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { themeConfig } from '../../../theme';
import { Button } from '../../../components/atom/button';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface IProps {
  open: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '659px',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 2,
  height: '25%',
};

const ConfirmModalPopup = ({ open, onClick }: IProps) => {
  return (
    <Modal open={open}>
      <Box sx={style}>
        <div style={{ marginTop: '1rem' }}>
          <Typography variant="h2" color="primary">
            Confirm Document Type Change
          </Typography>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginTop: '16px',
          }}
        >
          <ErrorOutlineIcon color="error" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <Typography
              sx={{ fontWeight: 'semibold', fontSize: '14px' }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              {`This action applies to`}
            </Typography>
            <Typography
              sx={{ fontWeight: 'semibold', fontSize: '14px' }}
              color={themeConfig.VALIDATION_ERROR_COLOR}
            >
              {`All pages`}
            </Typography>
            <Typography
              sx={{ fontWeight: 'semibold', fontSize: '14px' }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              {`of the document`}
            </Typography>
          </div>
        </div>
        <div
          style={{
            marginTop: '24px',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <Button
            variant="secondary"
            value="cancel"
            sx={{ marginRight: '8px' }}
            onClick={onClick}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            value="confirm"
            sx={{ marginRight: '8px' }}
            onClick={onClick}
          >
            Confirm
          </Button>
        </div>
      </Box>
    </Modal>
  );
};

export default ConfirmModalPopup;
