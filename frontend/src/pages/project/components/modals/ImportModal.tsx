import React from 'react';
import {
  Modal,
  Box,
  Typography,
  InputLabel,
  Paper,
  styled,
} from '@mui/material';
import Input from '../../../../components/atom/input/Input';
import SelectFilter from '../../../../components/atom/selectFilter/SelectFilter';
import Description from '../../../../components/atom/description/Description';
import FileUpload from '../../../../components/atom/fileupload/FileUpload';
import { Form } from '../../../../components/molecules/Form';
import { useQuery, useMutation } from '@tanstack/react-query';
import { themeConfig } from '../../../../theme';
import { Button } from '../../../../components/atom/button';
import {
  CreateProjectRequestErrorT,
  CreateProjectRequestT,
  CreateProjectResponseT,
  ProjectSchema,
  ProjectSchemaT,
  OptionT,
  ImportProjectSchema,
} from '../../types';
import { createProject, getUserDetails } from '../../api';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

interface ImportModalProps {
  handleClose: () => void;
  open: boolean;
}

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

const StyledInputLabel = styled(InputLabel)(({ theme }) => ({
  color: theme.palette.text.primary,
  fontFamily: theme.typography.fontFamily,
  fontWeight: '500',
  margin: '5px 0',
}));

const ImportModal: React.FC<ImportModalProps> = ({ handleClose, open }) => {
  const [orgIdOptions, setOrgIdOptions] = React.useState<OptionT[]>([]);

  const [input, setInput] = React.useState<CreateProjectRequestT>({
    name: '',
    description: '',
    organizationId: '',
    projectConfiguration: [],
  });

  const [defaultOrg, setDefaultOrg] = React.useState<OptionT>();

  const CreateProject = useMutation<
    CreateProjectResponseT,
    AxiosError<CreateProjectRequestErrorT>,
    CreateProjectRequestT
  >({
    mutationFn: createProject,
    onSuccess: () => {
      toast.success('Project created');
      handleClose();
    },
    onError: (error) => {
      toast.error(`${error.response?.data.message}`);
    },
  });

  const { data: userData, status: getUserStatus } = useQuery({
    queryFn: () => getUserDetails(),
    queryKey: ['user'],
  });

  const handleCreateProject = () => {
    CreateProject.mutate(input);
  };

  const validateImportDocument = (jsonObject: object) => {
    try {
      const result = ImportProjectSchema.parse(jsonObject);
      return { valid: true, data: result };
    } catch (error) {
      return { valid: false, error };
    }
  };

  React.useEffect(() => {
    if (getUserStatus === 'success') {
      const orgOptions: OptionT[] = userData.organizationIds.map((org) => ({
        label: org.name,
        id: org._id,
        value: org._id,
      }));
      setOrgIdOptions(orgOptions);
    }
  }, [userData, getUserStatus]);

  return (
    getUserStatus === 'success' && (
      <StyledModal open={open} onClose={handleClose}>
        <Paper sx={{ width: '812px' }}>
          <Form<ProjectSchemaT>
            schema={ProjectSchema}
            onSubmit={handleCreateProject}
          >
            {({ register, formState, setValue }) => {
              return (
                <>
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
                      Import Project
                    </Typography>
                    <Box sx={{ margin: '2rem 0' }}>
                      <StyledInputLabel>Project Name</StyledInputLabel>
                      <Input
                        placeholder="Enter Project Name"
                        size="small"
                        inputVariant="regular"
                        value={input?.name}
                        InputLabelProps={{
                          shrink: false,
                          sx: { fontWeight: '500' },
                        }}
                        {...register('name', {
                          onChange: (event) => {
                            setInput({
                              ...input,
                              name: event.target.value,
                            });
                          },
                        })}
                        error={formState.errors.name ? true : false}
                        helperText={
                          formState.errors.name
                            ? 'This field is required'
                            : null
                        }
                      />
                    </Box>
                    <Box sx={{ margin: '1rem 0' }}>
                      <StyledInputLabel>Description</StyledInputLabel>
                      <Description
                        value={input.description}
                        placeholder="Enter Description"
                        sx={{ width: '100%' }}
                        {...register('description', {
                          onChange: (event) => {
                            setInput({
                              ...input,
                              description: event.target.value,
                            });
                          },
                        })}
                        error={formState.errors.description ? true : false}
                        helperText={
                          formState.errors.description
                            ? 'This field is required'
                            : null
                        }
                      />
                    </Box>
                    <Box sx={{ margin: '1rem 0' }}>
                      <StyledInputLabel>Select Organization</StyledInputLabel>
                      <SelectFilter
                        placeholder="--Select Value--"
                        onChange={(_, value) => {
                          const selectedOrgId = (value as OptionT).id;
                          if (selectedOrgId) {
                            setInput({
                              ...input,
                              organizationId: selectedOrgId,
                            });
                            setValue('organizationId', selectedOrgId, {
                              shouldValidate: true,
                            });
                          }
                        }}
                        error={formState.errors.organizationId ? true : false}
                        helperText={
                          formState.errors.description
                            ? 'This field is required'
                            : undefined
                        }
                        defaultValue={defaultOrg}
                        options={orgIdOptions}
                        fullWidth
                      />
                    </Box>
                    <Box>
                      <StyledInputLabel>Upload File</StyledInputLabel>
                      <FileUpload
                        title="Drag and drop project files or"
                        onFilesSelected={(files) => {
                          files.forEach((file) => {
                            try {
                              if (!file.name.includes('json')) {
                                toast.error('Invalid file format');
                                return;
                              }

                              const content = file.content && file.content;

                              const formattedContent = JSON.parse(
                                content as string
                              );

                              const result =
                                validateImportDocument(formattedContent);

                              if (!result.valid) {
                                toast.error(
                                  'Import document contains errors or missing fields'
                                );
                              }

                              if (result.valid) {
                                toast.success('Document Imported');
                                if (result.data) {
                                  setInput((prevState) => ({
                                    ...prevState,
                                    name: result.data.name,
                                    description: result.data.description,
                                  }));

                                  setValue('name', result.data.name);
                                  setValue(
                                    'description',
                                    result.data.description
                                  );
                                  setValue(
                                    'projectConfiguration',
                                    result.data.projectConfiguration
                                  );
                                }
                              }

                              const orgOption = orgIdOptions.find(
                                (opt) =>
                                  opt.value === formattedContent.organizationId
                              );

                              setDefaultOrg(orgOption);
                            } catch (error) {
                              toast.error(
                                'Import document contains errors or missing fields'
                              );
                            }
                          });
                        }}
                      />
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
                      <Button type="submit">Import</Button>
                    </Box>
                  </Box>
                </>
              );
            }}
          </Form>
        </Paper>
      </StyledModal>
    )
  );
};

export default ImportModal;
