import React from 'react';
import { Modal, Box, Typography, Paper, styled } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { themeConfig } from '../../../../theme';
import { Button } from '../../../../components/atom/button';
import { ProjectDashboard } from '../../types';
import { deleteProject } from '../../api';
import toast from 'react-hot-toast';

interface ImportModalProps {
  handleClose: () => void;
  open: boolean;
  project: ProjectDashboard;
}

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

const DeleteModal: React.FC<ImportModalProps> = ({
  handleClose,
  open,
  project,
}) => {
  const queryClient = useQueryClient();

  const DeleteProject = useMutation({
    mutationFn: deleteProject,
    onSuccess: (data) => {
      toast.success(`${data.message}`);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: () => {
      toast.error('Project Delete Error');
    },
  });

  const handleDeleteProject = () => {
    DeleteProject.mutate({
      organizationId: project?.organizationId._id || '',
      projectId: project?._id || '',
    });
    handleClose();
  };

  return (
    project !== null && (
      <StyledModal open={open} onClose={handleClose}>
        <Paper sx={{ width: '812px' }}>
          <Box sx={{ padding: '24px' }}>
            <Typography
              component={'h1'}
              variant="h2"
              sx={{
                mt: 1,
                mb: 2,
                color: themeConfig.PRIMARY_MAIN_COLOR,
                fontWeight: 600,
              }}
            >
              {`Delete Project`}
            </Typography>
            <Box>
              <Typography variant="h3" color={themeConfig.TEXT_SECONDARY_COLOR}>
                {`Are you sure want to delete project ${project.name} ?`}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '1rem',
              }}
            >
              <Button
                onClick={handleClose}
                sx={{ marginRight: '10px' }}
                variant="secondary"
              >
                Cancel
              </Button>
              <Button onClick={handleDeleteProject}>Delete</Button>
            </Box>
          </Box>
        </Paper>
      </StyledModal>
    )
  );
};

export default DeleteModal;
