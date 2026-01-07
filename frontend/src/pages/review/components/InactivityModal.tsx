import Modal from '@mui/material/Modal';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { themeConfig } from '../../../theme';
import { Button } from '../../../components/atom/button';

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

const InactivityModal = ({ open, onClick }: IProps) => {
  return (
    <Modal open={open}>
      <Box sx={style}>
        <div style={{ marginTop: '1rem' }}>
          <Typography variant="h2" color="primary">
            File Inactivity
          </Typography>
        </div>
        <div>
          <Typography
            sx={{ marginTop: '16px', fontWeight: 'semibold', fontSize: '18px' }}
            color={themeConfig.TEXT_SECONDARY_COLOR}
          >
            The file cannot be access due to file inactivty
          </Typography>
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
            value="back_to_project"
            sx={{ marginRight: '8px' }}
            onClick={onClick}
          >
            Back to Project
          </Button>
          <Button
            variant="primary"
            value="next_file"
            sx={{ marginRight: '8px' }}
            onClick={onClick}
          >
            Next File
          </Button>
        </div>
      </Box>
    </Modal>
  );
};

export default InactivityModal;
