import React from 'react';
import { Modal, Box, Typography, Paper, styled } from '@mui/material';
import { Button } from '../../../../components/atom/button';
import { themeConfig } from '../../../../theme';

interface AlertProps {
  handleClose: () => void;
  handleFunction: () => void;
  open: boolean;
  content: {
    header: string;
    body: string;
  };
  approveButtonText: string;
}

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  padding: '1rem',
}));

const AlertModal: React.FC<AlertProps> = ({
  handleClose,
  handleFunction,
  open,
  content,
  approveButtonText,
}) => {
  return (
    <StyledModal open={open} onClose={handleClose}>
      <Paper sx={{ width: '812px', padding: '1rem' }}>
        <Typography
          variant="h2"
          sx={{ color: themeConfig.PRIMARY_MAIN_COLOR, marginBottom: '1rem' }}
        >
          {content.header}
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: '500', fontSize: 15 }}>
          {content.body}
        </Typography>
        <Box
          sx={{
            marginTop: 'auto',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <Button
            onClick={handleClose}
            variant="secondary"
            sx={{ marginRight: '0.5em' }}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleFunction}>
            {approveButtonText}
          </Button>
        </Box>
      </Paper>
    </StyledModal>
  );
};

export default AlertModal;
