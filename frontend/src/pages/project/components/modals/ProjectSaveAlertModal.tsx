import React from 'react';
import { Modal, Box, Typography, Paper, styled } from '@mui/material';
import { Button } from '../../../../components/atom/button';
import { themeConfig } from '../../../../theme';

interface ProjectSaveAlertProps {
  handleClose: () => void;
  handleFunction: () => void;
  open: boolean;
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

const ProjectSaveAlertModal: React.FC<ProjectSaveAlertProps> = ({
  handleClose,
  handleFunction,
  open,
}) => {
  return (
    <StyledModal open={open} onClose={handleClose}>
      <Paper sx={{ width: '812px', padding: '1rem' }}>
        <Typography
          variant="h2"
          sx={{ color: themeConfig.PRIMARY_MAIN_COLOR, marginBottom: '1rem' }}
        >
          Project Save
        </Typography>
        <Typography variant="body1">
          To continue you have to save the project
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
            Save Project
          </Button>
        </Box>
      </Paper>
    </StyledModal>
  );
};

export default ProjectSaveAlertModal;
