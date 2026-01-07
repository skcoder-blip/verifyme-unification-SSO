/* eslint-disable */
import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import {getNonDependencyDropdownValues} from '../../api/getNonDependencyDropdown'
import InputLabel from '@mui/material/InputLabel';
import Input from '../../../../components/atom/input/Input';
import { themeConfig } from '../../../../theme';
import { Button } from '../../../../components/atom/button';
import DeleteIcon from '@mui/icons-material/Delete';
import { useState, useEffect } from 'react';
import FileUpload from '../../../../components/atom/fileupload/FileUpload';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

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

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  projectId: string;
  docType: string;
  fieldKey: string;
  fieldName: string;
  projectDocumentTypeId: string;
  onSuccess?: (dropdownId: string, values?: string[]) => void;
};

export default function InitializedNonDependencyDialog({
  open,
  onClose,
  title,
  projectId,
  docType,
  fieldKey,
  fieldName,
  projectDocumentTypeId,
  onSuccess,
}: Props) {
  
  const { documentId } = useParams();
  const [input, setInput] = useState<string>('');
  const [list, setList] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Fetch existing dropdown values from supported_documenttypes when modal opens
  useEffect(() => {
    const fetchExistingDropdownValues = async () => {
      // Use documentId from URL as projectId, or fallback to prop projectId
      const currentProjectId = documentId || projectId;
      console.log(currentProjectId);
      
      // Only fetch if modal is open and we have required params
      if (!open || !currentProjectId || !docType) {
        return;
      }

      try {
        setIsLoading(true);
        
        const response = await getNonDependencyDropdownValues({
          projectId: currentProjectId,
          docType,
        });
        
        console.log('API Response:', response);
        //
        //@ts-ignore
        // Find the specific dropdown field that matches the current fieldKey
        const currentFieldData = response?.find((field: any) => field.key === fieldKey);
        
        if (currentFieldData) {
          setList(currentFieldData.value || []);
        } else {
          setList([]);
        }
        
             
      } catch (error) {
        console.error('Error fetching dropdown values:', error);
        setList([]);
        toast.error('Failed to load existing dropdown values');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExistingDropdownValues();
  }, [open, documentId, projectId, docType, fieldKey]);

  const handleAdd = () => {
    const value = (input || '').trim();
    if (!value) return;
    if (list.includes(value)) {
      toast.error('Value already exists')
      return;
    }
      
    setList([value, ...list]);
    list.reverse();
    setInput('');
  };

  const handleRemove = (index: number) => {
    const filteredList = list.filter((_, idx) => idx !== index);
    setList(filteredList);
  };

  const handleSubmit = async () => {
    if (!list.length) {
      toast.error('Please add at least one value');
      return;
    }
    let toastId: string | undefined;
    try {
      toastId = toast.loading('Submitting...');
      const { uploadNonDependencyDropdownApi } = await import('../../api/uploadNonDependencyDropdown');
      const payload: any = {
        docType,
        fieldKey,
        fieldName,
        dropdownValues: list,
      };
      if (projectId) payload.projectId = projectId;
      if (projectDocumentTypeId) payload.projectDocumentTypeId = projectDocumentTypeId;
      
      const res = await uploadNonDependencyDropdownApi(payload);
      if (toastId) toast.dismiss(toastId);
      toast.success(res.message || 'Saved');
      if (res.dropdownId && onSuccess) {
        onSuccess(res.dropdownId, list);
      }
      onClose();
    } catch (err) {
      if (toastId) toast.dismiss(toastId);
      const anyErr = err as { response?: { data?: { message?: string } } };
      toast.error(anyErr?.response?.data?.message || 'Failed to submit');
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
              {title}
            </Typography>
            {isLoading && (
              <Box sx={{ textAlign: 'center', mb: 2, p: 2, bgcolor: '#e3f2fd', borderRadius: '4px' }}>
                <Typography variant="body2" sx={{ color: themeConfig.BLACK_COLOR }}>
                  ⏳ Loading existing values...
                </Typography>
              </Box>
            )}

            <div>
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '20px',
                    }}
                  >
                    <Box sx={{ width: '100%' }}>
                      <InputLabel
                        sx={{ mb: 0.5, color: themeConfig.BLACK_COLOR }}
                      >
                        Enter values
                      </InputLabel>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <Input
                          fullWidth
                          size="small"
                          placeholder="Enter Values"
                          value={input}
                          onChange={(event) => {
                            setInput(event.target.value);
                          }}
                        />
                        <Button variant="secondary" onClick={handleAdd}>
                          Add
                        </Button>
                        <FileUpload
                          showUploadBox={false}
                          title="Drag and drop txt files or"
                          onFilesSelected={(files) => {
                            console.log('Files selected:', files);
                            files.forEach((file) => {
                              try {
                                console.log('Processing file:', file.name);
                                if (!file.name.includes('txt')) {
                                  toast.error('Invalid file format');
                                  return;
                                }

                                const reader = new FileReader();
                                reader.onload = (e) => {
                                  try {
                                    const content = e.target?.result as string;
                                    console.log('File content:', content);
                                    if (content) {
                                      const lines = content.trim().split('\n');
                                      console.log('Lines:', lines);
                                      
                                      if (lines.length) {
                                        // Split by both newlines and commas, then flatten the array
                                        const allValues = lines
                                          .map((line: string) => {
                                            // Split each line by comma and trim each value
                                            return line.split(',').map((value: string) => value.trim());
                                          })
                                          .flat() // Flatten the array of arrays
                                          .filter((v: string) => v.length > 0); // Remove empty values
                                        
                                        console.log('All values:', allValues);
                                        const unique = Array.from(new Set(allValues));
                                        console.log('Unique values:', unique);
                                        
                                        if (!unique.length) {
                                          toast.error('No valid values found in file');
                                          return;
                                        }
                                        
                                        setList((prevList: any) => {
                                          const combined = [...prevList, ...unique];
                                          const result = Array.from(new Set(combined));
                                          console.log('Updated list:', result);
                                          return result;
                                        });

                                        if (!input) {
                                          setInput(unique[0]);
                                        }
                                        
                                        toast.success(`Added ${unique.length} values from file`);
                                      }
                                    }
                                  } catch (error) {
                                    console.error('Error processing file content:', error);
                                    toast.error(
                                      'Import document contains errors or missing fields'
                                    );
                                  }
                                };
                                reader.readAsText(file);
                              } catch (error) {
                                console.error('Error reading file:', error);
                                toast.error(
                                  'Import document contains errors or missing fields'
                                );
                              }
                            });
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                  {list.length ? (
                    <Box sx={{ mt: 2 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            color: themeConfig.PRIMARY_MAIN_COLOR,
                            fontWeight: 600,
                          }}
                        >
                          Dropdown Values ({list.length})
                        </Typography>
                        {list.length > 0 && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: themeConfig.BLACK_COLOR,
                              fontStyle: 'italic',
                            }}
                          >
                            Click <DeleteIcon fontSize="small" sx={{ verticalAlign: 'middle', fontSize: '14px' }} /> to remove
                          </Typography>
                        )}
                      </Box>
                      <div
                        style={{
                          height: '150px',
                          overflowY: 'auto',
                          border: '1px solid #e0e0e0',
                          borderRadius: '4px',
                          padding: '8px',
                          backgroundColor: '#fafafa',
                        }}
                      >
                        {list.map((item, index) => {
                          return (
                            <div
                              key={index}
                              style={{
                                margin: '8px 0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '8px 12px',
                                backgroundColor: '#fff',
                                borderRadius: '4px',
                                border: '1px solid #e0e0e0',
                                transition: 'all 0.2s',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.boxShadow = 'none';
                              }}
                            >
                              <span
                                style={{
                                  textAlign: 'left',
                                  width: '90%',
                                  color: themeConfig.BLACK_COLOR,
                                  fontSize: '14px',
                                }}
                              >
                                {item}
                              </span>
                              <span
                                onClick={() => handleRemove(index)}
                                style={{
                                  cursor: 'pointer',
                                  color: themeConfig.VALIDATION_ERROR_COLOR,
                                  display: 'flex',
                                  alignItems: 'center',
                                  transition: 'transform 0.2s',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform = 'scale(1.2)';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = 'scale(1)';
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </Box>
                  ) : !isLoading ? (
                    <Box sx={{ mt: 2, textAlign: 'center', p: 2, bgcolor: '#f5f5f5', borderRadius: '4px' }}>
                      <Typography variant="body2" sx={{ color: themeConfig.BLACK_COLOR, fontStyle: 'italic' }}>
                        No values yet. Add values above or upload a text file.
                      </Typography>
                    </Box>
                  ) : null}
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
                        opacity: list.length === 0 ? 0.5 : 1,
                        cursor: list.length === 0 ? 'not-allowed' : 'pointer',
                      }}
                      variant="primary"
                      onClick={handleSubmit}
                      disabled={list.length === 0}
                    >
                      Confirm
                    </Button>
                  </Box>
                  
                </>
            </div>
          </Box>
        </Fade>
      </Modal>
    </div>
  );
} 