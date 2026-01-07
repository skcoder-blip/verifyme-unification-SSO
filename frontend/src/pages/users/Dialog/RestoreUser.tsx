import { Modal, Box, Typography, Paper, styled } from '@mui/material';
import { themeConfig } from '../../../theme';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../../components/atom/button';
import queryClient from '../../../lib/queryClient';
import toast from 'react-hot-toast';
import { RestoreUserApi } from '../api/restoreUserApi';
import { UpdateUserData } from '../api/updateUserApi';

type Props = {
  open: boolean;
  userId: string;
  email: string;
  onClose: () => void;
  userDetails: UpdateUserData;
};

type RestoreUserParamT = {
  userId: string;
};

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

export default function RestoreUserDialog({
  open,
  onClose,
  userId,
  email,
  userDetails,
}: Props) {
  const restoreUserMutation = useMutation({
    mutationFn: (userInfo: RestoreUserParamT) => {
      return RestoreUserApi(userInfo.userId, userDetails);
    },
    onSuccess: () => {
      toast.success('User restored successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
  const restoreUser = async () => {
    await restoreUserMutation.mutateAsync({ userId });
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
            {`Restore User`}
          </Typography>
          <Box>
            <Typography
              variant="h5"
              sx={{ fontSize: '1rem', fontWeight: 500 }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              {`User with ${email} already exist but deleted, do you want to restore this user? Note: A verification email will be sent to the registered email address`}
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
                restoreUser();
                onClose();
              }}
            >
              Restore
            </Button>
          </Box>
        </Box>
      </Paper>
    </StyledModal>
  );
}
