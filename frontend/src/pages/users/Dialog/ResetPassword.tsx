import { Modal, Box, Typography, Paper, styled } from '@mui/material';
import { themeConfig } from '../../../theme';
import { useMutation } from '@tanstack/react-query';
import { ResetPassword } from '../api/resetPassword';
import { Button } from '../../../components/atom/button';
import toast from 'react-hot-toast';

type Props = {
  open: boolean;
  orgId: string;
  userId: string;
  onClose: () => void;
};

type ResetPasswordInfoT = {
  _id: string;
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

export default function ResetPasswordDialog({
  open,
  onClose,
  orgId,
  userId,
}: Props) {
  const resetPasswordMutation = useMutation({
    mutationFn: (ResetPasswordInfo: ResetPasswordInfoT) => {
      return ResetPassword(ResetPasswordInfo);
    },
    onSuccess: () => {
      toast.success('An email has been sent to reset the password.');
      onClose();
    },
  });
  const handleReset = async () => {
    await resetPasswordMutation.mutateAsync({ _id: userId, orgId: orgId });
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
            {`Reset Password`}
          </Typography>
          <Box>
            <Typography
              variant="h3"
              sx={{ fontSize: '1rem', fontWeight: 500 }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              Are you sure you want to reset the password? <br />
              <b>
                Note: An email will be sent to the registered email address for
                resetting the password.{' '}
              </b>
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: '1rem',
            }}
          >
            <div>
              <Button
                onClick={onClose}
                sx={{ mx: 2 }}
                variant="secondary"
                type="reset"
              >
                Cancel
              </Button>
              <Button onClick={handleReset} variant="primary" type="button">
                Reset
              </Button>
            </div>
          </Box>
        </Box>
      </Paper>
    </StyledModal>
  );
}
