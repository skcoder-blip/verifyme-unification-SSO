import { Modal, Box, Typography, Paper, styled } from '@mui/material';
import { themeConfig } from '../../../theme';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../../components/atom/button';
import { DeleteUser } from '../api/deleteUserApi';
import queryClient from '../../../lib/queryClient';
import toast from 'react-hot-toast';

type Props = {
  open: boolean;
  orgId: string;
  userId: string;
  onClose: () => void;
};

type DeletePasswordParamT = {
  userId: string;
  orgId: string;
};

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

export default function DeleteUserDialog({
  open,
  onClose,
  orgId,
  userId,
}: Props) {
  const deleteUserMutation = useMutation({
    mutationFn: (userInfo: DeletePasswordParamT) => {
      return DeleteUser(userInfo);
    },
    onSuccess: () => {
      toast.success('User deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
  const handleDelete = async () => {
    await deleteUserMutation.mutateAsync({ userId, orgId });
  };

  return (
    <StyledModal open={open} onClose={onClose}>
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
            {`Delete User`}
          </Typography>
          <Box>
            <Typography
              variant="h3"
              sx={{ fontSize: '1rem', fontWeight: 500 }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              {`Please confirm the deletion of this user. Note that once deleted, the user will no longer have access to their account`}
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
              onClick={onClose}
              sx={{ marginRight: '10px' }}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleDelete();
                onClose();
              }}
            >
              Confirm
            </Button>
          </Box>
        </Box>
      </Paper>
    </StyledModal>
  );
}
