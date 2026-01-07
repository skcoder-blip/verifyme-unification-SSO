import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Paper,
  Grid,
  IconButton,
} from '@mui/material';
import {
  Close as CloseIcon,
  Check as CheckIcon,
  Description as DescriptionIcon,
  List as ListIcon,
  Layers as LayersIcon,
} from '@mui/icons-material';

interface Field {
  field_key: string;
  field_name: string;
  field_type: string;
}

interface MultipartItem {
  multipart_key: string;
  multipart_name: string;
  fields: Field[];
}

interface CollectionItem {
  collection_key: string;
  collection_name: string;
  fields: Field[];
}

interface ExcelData {
  Single: Field[];
  Multipart: MultipartItem[];
  Collection: CollectionItem[];
}

interface ExcelDataModalProps {
  data: ExcelData;
  onClose: () => void;
  onConfirm?: (data: ExcelData) => void;
}

const ExcelDataModal: React.FC<ExcelDataModalProps> = ({ data, onClose, onConfirm }) => {
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);

  const handleConfirm = (): void => {
    setIsConfirmed(true);
    if (onConfirm) {
      onConfirm(data);
    }
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleCancel = (): void => {
    onClose();
  };

  return (
    <Dialog
      open={true}
      onClose={handleCancel}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          maxHeight: '90vh',
          height: '90vh',
        },
      }}
    >
      <DialogTitle sx={{ 
        background: 'linear-gradient(45deg, #6666CC 30%, #6666CC 90%)',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        py: 2,
      }}>
        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
          Document Configuration Preview
        </Typography>
        <IconButton
          onClick={handleCancel}
          sx={{ color: 'white' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, overflow: 'auto' }}>
        {/* Single Fields Section */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pb: 1, borderBottom: '2px solid #e3f2fd' }}>
          <DescriptionIcon sx={{ color: '#6666CC', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
              Single Fields
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {data.Single.map((field, index) => (
              <Paper
                key={index}
                elevation={1}
                sx={{
                  p: 2,
                  backgroundColor: '#f3f4f6',
                  '&:hover': { backgroundColor: '#e5e7eb' },
                  transition: 'background-color 0.2s',
                }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                      Field Key:
                    </Typography>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#333' }}>
                      {field.field_key}
                    </Typography>
                  </Grid>
                  <Grid item xs={4}>
                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                      Display Name:
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#333' }}>
                      {field.field_name}
                    </Typography>
                  </Grid>
                  <Grid item xs={4}>
                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                      Type:
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#333' }}>
                      {field.field_type}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Box>
        </Box>

        {/* Multipart Section */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pb: 1, borderBottom: '2px solid #f3e5f5' }}>
          <LayersIcon sx={{ color: '#6666CC', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
              Multipart Fields
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {data.Multipart.map((multipart, mpIndex) => (
              <Paper
                key={mpIndex}
                elevation={1}
                sx={{
                  p: 2,
                  backgroundColor: '#fafafa',
                  borderLeft: '4px solid #9c27b0',
                }}
              >
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                    Group:
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
                    {multipart.multipart_name}
                    <Typography component="span" variant="caption" sx={{ ml: 1, color: '#666', fontFamily: 'monospace' }}>
                      ({multipart.multipart_key})
                    </Typography>
                  </Typography>
                </Box>
                <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {multipart.fields.map((field, fieldIndex) => (
                    <Paper
                      key={fieldIndex}
                      elevation={0}
                      sx={{ p: 1.5, backgroundColor: 'white' }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={4}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                            Field Key:
                          </Typography>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#333' }}>
                            {field.field_key}
                          </Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                            Display Name:
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#333' }}>
                            {field.field_name}
                          </Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                            Type:
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#333' }}>
                            {field.field_type}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>

        {/* Collection Section */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pb: 1, borderBottom: '2px solid #fce4ec' }}>
          <ListIcon sx={{ color: '#6666CC', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
              Collection Fields
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {data.Collection.map((collection, colIndex) => (
              <Paper
                key={colIndex}
                elevation={1}
                sx={{
                  p: 2,
                  backgroundColor: '#fafafa',
                  borderLeft: '4px solid #e91e63',
                }}
              >
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                    Collection:
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
                    {collection.collection_name}
                    <Typography component="span" variant="caption" sx={{ ml: 1, color: '#666', fontFamily: 'monospace' }}>
                      ({collection.collection_key})
                    </Typography>
                  </Typography>
                </Box>
                <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {collection.fields.map((field, fieldIndex) => (
                    <Paper
                      key={fieldIndex}
                      elevation={0}
                      sx={{ p: 1.5, backgroundColor: 'white' }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={4}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                            Field Key:
                          </Typography>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#333' }}>
                            {field.field_key}
                          </Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                            Display Name:
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#333' }}>
                            {field.field_name}
                          </Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#666' }}>
                            Type:
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#333' }}>
                            {field.field_type}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, backgroundColor: '#f5f5f5' }}>
        {!isConfirmed ? (
          <>
            <Typography variant="body1" sx={{ flexGrow: 1, textAlign: 'center', fontWeight: 'bold', color: '#333' }}>
              Is this configuration correct?
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                onClick={handleCancel}
                variant="outlined"
                sx={{ minWidth: 100 }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                variant="contained"
                startIcon={<CheckIcon />}
                sx={{
                  background: 'linear-gradient(45deg, #6666CC 30%, #6666CC 90%)',
                  minWidth: 100,
                }}
              >
                Confirm
              </Button>
            </Box>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#4caf50' }}>
              <CheckIcon sx={{ backgroundColor: '#e8f5e8', borderRadius: '50%', p: 0.5 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Configuration Confirmed!
              </Typography>
            </Box>
          </Box>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ExcelDataModal;