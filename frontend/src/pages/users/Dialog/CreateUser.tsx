import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import Input from '../../../components/atom/input/Input';
import { themeConfig } from '../../../theme';
import { Form } from '../../../components/molecules/Form';
import { CreateUserSchema, CreateUserSchemaT, UsersT } from '../types';
import { Button } from '../../../components/atom/button';
import React, { useEffect, useState } from 'react';
import { createUserApi, CreateUserT } from '../api/createUserApi';
import { useMutation } from '@tanstack/react-query';
import { MenuItem, TextField } from '@mui/material';
import queryClient from '../../../lib/queryClient';
import { updateUserApi, UpdateUserData } from '../api/updateUserApi';
import toast from 'react-hot-toast';
import axios, { AxiosError } from 'axios';
import RestoreUserDialog from './RestoreUser';
import { UserInputT } from '../userSummary';
import SelectFilter from '../../../components/atom/selectFilter/SelectFilter';
import { ROLES } from '../../../constants';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 650,
  height: 'fit-content',
  bgcolor: '#fff',
  borderRadius: '5px',
  p: 4,
};

export type OptionsT = {
  label: string;
  id?: string;
  value: string;
  disabled?: boolean;
};

type UserSchemaT = {
  name: string;
  email?: string;
  password?: string;
  role: string;
};

export type updateUserT = {
  _id: string;
  name: string;
  role: string;
  email: string;
  orgIds: OptionsT[];
  isUpdate: boolean;
};

type CreateUserProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  options: OptionsT[];
  userDetails: updateUserT | null;
  currentUser: UsersT | null;
};

export default function CreateUserDialog({
  open,
  onClose,
  title,
  options,
  userDetails,
  currentUser,
}: CreateUserProps) {
  const [orgs, setOgrs] = useState<OptionsT[]>([]);
  const [openRestore, setOpenRestore] = useState(false);
  const [roles, setRoles] = useState([
    {
      label: 'Organization Admin',
      value: 'org_admin',
    },
    {
      label: 'QC Lead',
      value: 'qc_lead',
    },
    {
      label: 'QC Analyst',
      value: 'qc_analyst',
    },
  ]);
  const [input, setInput] = useState<UserInputT>({
    nameField: '',
    emailField: '',
    role: '',
    password: '',
    showOrgEmptyError: false,
  });
  const [userExistId, setUserExistId] = useState('');
  const [userRestoreDetails, setUserRestoreDetails] = useState({
    name: '',
    role: '',
    orgIds: [''],
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: CreateUserT) => {
      await createUserApi(data);
    },
    onSuccess: () => {
      toast.success('User created successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setInput({
        nameField: '',
        emailField: '',
        role: '',
        password: '',
        showOrgEmptyError: false,
      });
      onClose();
    },
    onError: (err: Error | AxiosError) => {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 409) {
          setOpenRestore(true);
          const userId = err.response.data.message.split('-')[1];
          setUserExistId(userId);
        } else {
          toast.error(err.response?.data.message);
        }
      } else {
        toast.error('Failed to create user');
      }
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({
      data,
      userId,
    }: {
      data: UpdateUserData;
      userId: string;
    }) => {
      await updateUserApi(data, userId);
    },
    onSuccess: () => {
      toast.success('User updated successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onClose();
    },
    onError: (err: Error | AxiosError) => {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data.message);
      } else {
        toast.error('Failed to update user');
      }
    },
  });

  const handleUser = async (value: UserSchemaT) => {
    if (!orgs.length) {
      setInput({
        ...input,
        showOrgEmptyError: true,
      });
    }
    let orgIds: string[] = [];
    if (orgs.length) {
      orgIds = orgs.map((org) => (org.id ? org.id : ''));
    }
    if (!orgIds.length) {
      toast.error('Please provide atleast one organization');
      return;
    }
    const createUserData = {
      ...value,
      orgIds,
    };

    try {
      if (userDetails && userDetails.isUpdate) {
        const dataToBeSent = {
          name: createUserData.name,
          role: createUserData.role,
          orgIds: createUserData.orgIds,
        };
        await updateUserMutation.mutateAsync({
          data: dataToBeSent,
          userId: userDetails._id,
        });
      } else {
        setUserRestoreDetails({
          name: createUserData.name,
          role: createUserData.role,
          orgIds: createUserData.orgIds,
        });
        await createUserMutation.mutateAsync(createUserData);
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    if (currentUser) {
      const listRoles = roles.filter((role) => {
        return currentUser?.role === ROLES.SUPER_ADMIN
          ? role.value === 'org_admin'
          : currentUser.role === ROLES.ORG_ADMIN && role.value !== 'org_admin';
      });
      setRoles(listRoles);
    }
  }, []);

  useEffect(() => {
    if (userDetails) {
      setOgrs(userDetails.orgIds);
    }
  }, []);

  useEffect(() => {
    setInput({
      nameField: '',
      emailField: '',
      role: '',
      password: '',
      showOrgEmptyError: false,
    });
  }, [open]);

  return (
    <div>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={onClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <Fade in={open}>
          <Box sx={style}>
            <Typography
              id="transition-modal-title"
              variant="h2"
              component="h2"
              sx={{
                color: themeConfig.PRIMARY_MAIN_COLOR,
                mb: 4,
              }}
            >
              {title}
            </Typography>
            <Form<CreateUserSchemaT>
              schema={CreateUserSchema}
              onSubmit={handleUser}
            >
              {({ register, formState }) => (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '20px',
                    }}
                  >
                    <Box sx={{ width: '50%' }}>
                      <InputLabel
                        sx={{ mb: 0.5, color: themeConfig.BLACK_COLOR }}
                      >
                        Name
                      </InputLabel>
                      <Input
                        fullWidth
                        size="small"
                        placeholder="John"
                        value={input.nameField || userDetails?.name || ''}
                        error={formState.errors.name ? true : false}
                        {...register('name', {
                          onChange: (event) => {
                            setInput({
                              ...input,
                              nameField: event.target.value,
                            });
                          },
                        })}
                      />
                      {formState.errors.name && (
                        <p style={{ color: 'red' }}>
                          {formState.errors.name.message}
                        </p>
                      )}
                    </Box>
                    <Box sx={{ width: '50%' }}>
                      <InputLabel
                        sx={{ mb: 0.5, color: themeConfig.BLACK_COLOR }}
                      >
                        Email
                      </InputLabel>
                      <Input
                        placeholder="john@gmail.com"
                        fullWidth
                        size="small"
                        type="email"
                        inputProps={{
                          style: {
                            cursor: userDetails ? 'not-allowed' : 'default',
                          },
                        }}
                        value={userDetails?.email || input.emailField || ''}
                        error={formState.errors.email ? true : false}
                        {...register('email', {
                          disabled: userDetails?.email ? true : false,
                          onChange: (evt) => {
                            setInput({
                              ...input,
                              emailField: evt.target.value,
                            });
                          },
                        })}
                      />
                      {formState.errors.email && (
                        <p style={{ color: 'red' }}>
                          {formState.errors.email.message}
                        </p>
                      )}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      mt: formState.errors.name ? 0 : 1.5,
                      mb: 1.5,
                    }}
                  >
                    <Box sx={{ width: '48%' }}>
                      <InputLabel
                        sx={{ mb: 0.5, color: themeConfig.BLACK_COLOR }}
                      >
                        Role
                      </InputLabel>
                      <TextField
                        select
                        fullWidth
                        label="--Select-a-Role--"
                        size="small"
                        type="text"
                        value={input.role || userDetails?.role || ''}
                        error={formState.errors.role ? true : false}
                        {...register('role', {
                          onChange: (
                            evt: React.ChangeEvent<HTMLInputElement>
                          ) => {
                            setInput({
                              ...input,
                              role: evt.target.value,
                            });
                          },
                        })}
                      >
                        {roles.map((role) => {
                          return (
                            currentUser?.role !== role.value && (
                              <MenuItem
                                sx={{ background: '#fff' }}
                                key={role.value}
                                value={role.value}
                              >
                                {role.label}
                              </MenuItem>
                            )
                          );
                        })}
                      </TextField>
                      {formState.errors.role && (
                        <p style={{ color: 'red' }}>
                          {formState.errors.role.message}
                        </p>
                      )}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '10px',
                    }}
                  >
                    <Box sx={{ width: '100%' }}>
                      <InputLabel
                        sx={{ mb: 0.7, color: themeConfig.BLACK_COLOR }}
                      >
                        Organizations
                      </InputLabel>
                      <SelectFilter
                        multiple={true}
                        fullWidth
                        options={options}
                        defaultValue={userDetails?.orgIds}
                        placeholder="--Select-Organization--"
                        onChange={(_, value) => {
                          if (Array.isArray(value)) {
                            setOgrs(value);
                          }
                        }}
                      />
                      {input.showOrgEmptyError && !orgs.length && (
                        <p style={{ color: 'red' }}>Organization is required</p>
                      )}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 2,
                      mt: 6,
                    }}
                  >
                    <Button
                      variant="secondary"
                      onClick={onClose}
                      sx={{
                        height: 40,
                        padding: '4px 12px',
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      sx={{
                        height: 40,
                        padding: '4px 12px',
                      }}
                      variant="primary"
                      type="submit"
                    >
                      {userDetails ? 'Update' : 'Create'}
                    </Button>
                  </Box>
                </>
              )}
            </Form>
          </Box>
        </Fade>
      </Modal>
      <RestoreUserDialog
        open={openRestore}
        onClose={() => {
          onClose();
          setOpenRestore(false);
        }}
        userId={userExistId}
        email={input.emailField}
        userDetails={userRestoreDetails}
      />
    </div>
  );
}
