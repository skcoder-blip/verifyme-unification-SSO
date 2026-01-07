import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import Input from '../../../../components/atom/input/Input';
import { themeConfig } from '../../../../theme';
import { Form } from '../../../../components/molecules/Form';
import { Button } from '../../../../components/atom/button';
import DeleteIcon from '@mui/icons-material/Delete';
import { useState } from 'react';
import {
  InitializeNonDependencySchema,
  InitializeNonDependencySchemaT,
} from '../../types/documenttype';
import FileUpload from '../../../../components/atom/fileupload/FileUpload';
import toast from 'react-hot-toast';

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
};

export default function InitializedNonDependencyDialog({
  open,
  onClose,
  title,
}: Props) {
  const [input, setInput] = useState<string>('');
  const [list, setList] = useState<string[]>([]);

  const handleSubmit = () => {};

  const handleAdd = () => {
    console.log('input', input);
    setList([input, ...list]);
  };

  const handleRemove = (index: number) => {
    const filteredList = list.filter((_, idx) => idx !== index);
    setList(filteredList);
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
            <Form<InitializeNonDependencySchemaT>
              schema={InitializeNonDependencySchema}
              onSubmit={handleSubmit}
            >
              {({ register, formState }) => (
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
                          error={formState.errors.name ? true : false}
                          {...register('name', {
                            onChange: (event) => {
                              setInput(event.target.value);
                            },
                          })}
                        />
                        {formState.errors.name && (
                          <p style={{ color: 'red' }}>
                            {formState.errors.name.message}
                          </p>
                        )}
                        <Button variant="secondary" onClick={handleAdd}>
                          Add
                        </Button>
                        <FileUpload
                          showUploadBox={false}
                          title="Drap and drop txt files or"
                          onFilesSelected={(files) => {
                            files.forEach((file) => {
                              try {
                                if (!file.name.includes('txt')) {
                                  toast.error('Invalid file format');
                                  return;
                                }

                                const content =
                                  file.content &&
                                  file.content.toString().trim().split('\n');

                                if (content && content.length) {
                                  setList(content);
                                }
                              } catch (error) {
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
                    <div
                      style={{
                        marginTop: '10px',
                        height: '100px',
                        overflowY: 'scroll',
                      }}
                    >
                      {list &&
                        list.length &&
                        list.map((item, index) => {
                          return (
                            <div
                              key={index}
                              style={{
                                margin: '10px 0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '5px',
                              }}
                            >
                              <span
                                onClick={() => handleRemove(index)}
                                style={{
                                  cursor: 'pointer',
                                  color: themeConfig.VALIDATION_ERROR_COLOR,
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </span>
                              <span style={{ textAlign: 'left', width: '90%' }}>
                                {item}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    ''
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
                      Confirm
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