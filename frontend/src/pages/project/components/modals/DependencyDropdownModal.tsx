import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import { themeConfig } from '../../../../theme';
import { Form } from '../../../../components/molecules/Form';
import { Button } from '../../../../components/atom/button';
import FileUpload from '../../../../components/atom/fileupload/FileUpload';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { IconButton, MenuItem, TextField } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import toast from 'react-hot-toast';
import {
  UploadDepedencyDropdownSchema,
  UploadDepedencyDropdownSchemaT,
} from '../../../users/types';
import { uploadDependencyDropdownApi } from '../../api/uploadDependencyDropdown';
import axios from 'axios';
import { getProject } from '../../api';
import { getDropdownValuesApi } from '../../api/getDropdownValues';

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
  id: string;
  value: string;
  disabled?: boolean;
};

type Props = {
  projectId: string;
  orgId: string;
  open: boolean;
  onClose: () => void;
};

export default function DependencyDropdownModal({
  projectId,
  orgId,
  open,
  onClose,
}: Props) {
  const [documentTypeOptions, setDocumentTypeOptions] = useState<OptionsT[]>(
    []
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [fileData, setFileData] = useState<Record<string, any>>({
    name: '',
    content: {},
  });
  /*eslint-disable-next-line @typescript-eslint/no-explicit-any*/
  const [tempFileData, setTempFileData] = useState<Record<string, any>>({
    name: '',
    content: {},
  });
  const [documentTypeValue, setDocumentTypeValue] = useState('');
  const [showWarning, setShowWarning] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const { data: projectData, status: getProjectStatus } = useQuery({
    queryFn: () =>
      getProject({
        projectId: projectId || '',
        organizationId: orgId || '',
      }),
    queryKey: [`projectDetails_${projectId}`],
    enabled: !!projectId,
  });

  const downloadJsonFile = () => {
    const data = JSON.stringify(fileData.content, null, 2); // Stringify JSON data
    const blob = new Blob([data], { type: 'application/json' }); // Create a blob
    const url = URL.createObjectURL(blob); // Create a URL for the blob

    // Create an anchor element and simulate a click to download
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileData.name}`; // Set the file name
    a.click();

    // Clean up by revoking the object URL
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (getProjectStatus === 'success') {
      const docOptions = projectData.projectConfiguration.map((config) => {
        return {
          label: config.docType,
          id: config._id || '',
          value: config.docType,
        };
      });
      console.log('📋 Document Type Options (Dropdown Data):', docOptions);
      console.log('📋 Project Data:', projectData);
      console.log('📋 Project Configuration:', projectData.projectConfiguration);
      setDocumentTypeValue(docOptions[0].label);
      setDocumentTypeOptions(docOptions);
      setFileData({});
      setShowWarning(false);
      setErrorMessage('');
    }
  }, [projectData, getProjectStatus]);

  const handleDependencyDropdown = async (value: Record<string, string>) => {
    if (!fileData.content) {
      toast.error('File cannot be empty');
      return;
    }
    let toastId;
    try {
      console.log('📤 Form Submission Data:', {
        formValue: value,
        documentTypeOptions: documentTypeOptions,
        selectedDocType: value.docType,
        fileData: fileData
      });
      const doctype = documentTypeOptions.filter(
        (doc) => doc.label === value.docType
      );

      const requestData = {
        projectId: projectId,
        docType: doctype[0].label,
        fileName: fileData.name,
        fileData: fileData.content,
      };
      toastId = toast.loading('Validating..');
      await uploadDependencyDropdownApi(requestData);
      toast.dismiss(toastId);
      setErrorMessage('');
      toast.success('Accepted Successfully');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.dismiss(toastId);
        setErrorMessage(error.response?.data.message);
      }
    }
  };

  useEffect(() => {
    getDropdownUploadedFile({
      projectId: projectId,
      docType: documentTypeValue,
    });
  }, [documentTypeValue]);

  const getDropdownUploadedFile = async (projectData: {
    projectId: string;
    docType: string;
  }) => {
    try {
      console.log('📥 Fetching dropdown file data for:', projectData);
      const data = await getDropdownValuesApi(projectData);
      console.log('📥 Retrieved dropdown file data:', {
        fileName: data.fileName,
        content: data.content,
        fullResponse: data
      });
      setFileData({
        name: data.fileName,
        content: data.content,
      });
    } catch (error) {
      console.log('❌ Error fetching dropdown file data:', error);
    }
  };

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
              Import Interdependent Fields
            </Typography>
            <Form<UploadDepedencyDropdownSchemaT>
              schema={UploadDepedencyDropdownSchema}
              onSubmit={handleDependencyDropdown}
            >
              {({ register, formState }) => (
                <>
                  <Box
                    sx={{
                      mt: formState.errors.docType ? 0 : 1.5,
                      mb: 1.5,
                    }}
                  >
                    <Box>
                      <InputLabel
                        sx={{ mb: 0.5, color: themeConfig.BLACK_COLOR }}
                      >
                        Doctype
                      </InputLabel>
                      <TextField
                        select
                        fullWidth
                        label="--Select-a-Doctype--"
                        size="small"
                        type="text"
                        value={documentTypeValue}
                        error={formState.errors.docType ? true : false}
                        {...register('docType', {
                          onChange: (
                            evt: React.ChangeEvent<HTMLInputElement>
                          ) => {
                            console.log('🔄 Dropdown Selection Changed:', {
                              selectedValue: evt.target.value,
                              allOptions: documentTypeOptions,
                              selectedOption: documentTypeOptions.find(opt => opt.value === evt.target.value)
                            });
                            setDocumentTypeValue(evt.target.value);
                            getDropdownUploadedFile({
                              projectId: projectId,
                              docType: evt.target.value,
                            });
                          },
                        })}
                      >
                        {documentTypeOptions.map((role) => {
                          return (
                            <MenuItem
                              sx={{ background: '#fff' }}
                              key={role.value}
                              value={role.value}
                            >
                              {role.label}
                            </MenuItem>
                          );
                        })}
                      </TextField>
                      {formState.errors.docType && (
                        <p style={{ color: 'red' }}>
                          {formState.errors.docType.message}
                        </p>
                      )}
                    </Box>
                    <Box>
                      <InputLabel
                        sx={{ mt: 1, mb: 0.5, color: themeConfig.BLACK_COLOR }}
                      >
                        Upload File
                      </InputLabel>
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
                              if (fileData.name && fileData.content) {
                                setIsRemoving(false);
                                setShowWarning(true);
                                setTempFileData({
                                  name: file.name,
                                  content: formattedContent,
                                });
                              } else {
                                setFileData({
                                  name: file.name,
                                  content: formattedContent,
                                });
                              }
                              console.log('fileFormat', formattedContent);
                            } catch (error) {
                              toast.error(
                                'Import document contains errors or missing fields'
                              );
                            }
                          });
                        }}
                      />
                      {showWarning && (
                        <>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <p>
                              <b>Warning:</b> This file may be removed or
                              replaced, which could lead to data loss. Please
                              confirm to proceed.
                            </p>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                            >
                              <button
                                onClick={() => {
                                  setIsRemoving(false);
                                  setShowWarning(false);
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => {
                                  if (isRemoving) {
                                    setFileData({});
                                  } else {
                                    setFileData(tempFileData);
                                  }
                                  setErrorMessage('');
                                  setShowWarning(false);
                                }}
                              >
                                Confirm
                              </button>
                            </Box>
                          </Box>
                        </>
                      )}
                      <Box
                        sx={{
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center',
                        }}
                      >
                        <Button
                          onClick={() => downloadJsonFile()}
                          variant="secondary"
                          disabled={fileData.name ? false : true}
                          sx={{ mt: 2 }}
                        >
                          Download {fileData.name}
                        </Button>
                        {fileData.name && (
                          <IconButton
                            sx={{ mt: 2 }}
                            size="small"
                            onClick={() => {
                              setIsRemoving(true);
                              setShowWarning(true);
                            }}
                          >
                            <CloseIcon
                              sx={{
                                color: themeConfig.VALIDATION_ERROR_COLOR,
                              }}
                            />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                  </Box>
                  {errorMessage && (
                    <>
                      <p
                        style={{
                          color: themeConfig.VALIDATION_ERROR_COLOR,
                          fontSize: '0.85rem',
                        }}
                      >
                        {errorMessage}
                      </p>
                    </>
                  )}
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
                        padding: '4px 12px',
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      sx={{
                        padding: '4px 12px',
                      }}
                      variant="primary"
                      type="submit"
                    >
                      Validate
                    </Button>
                  </Box>
                </>
              )}
            </Form>
          </Box>
        </Fade>
      </Modal>
    </div>
  );
}
