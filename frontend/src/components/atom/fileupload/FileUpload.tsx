import React, { useRef, useState } from 'react';
import { Box, Button, styled, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import UploadFileIcon from '@mui/icons-material/UploadFile';

interface FileUploadProps {
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void; // ✅ Changed type to File[]
  handleSelectClick?: () => boolean;
  title: string;
  showUploadBox?: boolean;
}

const UploadBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isDragging',
})<{ isDragging: boolean }>(({ theme, isDragging }) => ({
  maxWidth: '764px',
  width: '100%',
  height: '90px',
  border: '1px dashed #ccc',
  borderRadius: theme.shape.borderRadius,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  cursor: 'pointer',
  borderColor: isDragging ? 'primary.main' : 'inherit',
  background: theme.palette.background.default,
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
  ...(isDragging && {
    borderColor: theme.palette.primary.main,
    borderWidth: '2px',
    backgroundColor: theme.palette.action.hover,
  }),
}));

const BrowseButton = styled(Button)(({ theme }) => ({
  marginLeft: theme.spacing(1),
  textTransform: 'none',
  padding: '3px 10px',
  background: theme.palette.background.paper,
  color: theme.palette.secondary.main,
}));

const FileUpload: React.FC<FileUploadProps> = ({
  multiple = false,
  onFilesSelected,
  handleSelectClick,
  title,
  showUploadBox = true,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(event.dataTransfer.files);
    onFilesSelected(droppedFiles); // ✅ pass real File[]
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const selectedFiles = Array.from(event.target.files);
      onFilesSelected(selectedFiles); // ✅ pass real File[]
    }
  };

  const handleBrowseClick = () => {
    if (handleSelectClick) {
      const result = handleSelectClick();
      if (result) {
        fileInputRef.current?.click();
      }
      return false;
    }
    fileInputRef.current?.click();
  };

  return showUploadBox ? (
    <UploadBox
      isDragging={isDragging}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileInput}
        multiple={multiple}
        accept=".xlsx,.xls,.txt" // ✅ restrict to Excel files
      />
      <Typography variant="body1" color="text.secondary">
        {isDragging ? 'Drop here' : title}
      </Typography>
      <BrowseButton variant="outlined" onClick={handleBrowseClick}>
        <Typography variant="button" fontWeight="regular">
          Browse
        </Typography>
      </BrowseButton>
    </UploadBox>
  ) : (
    <Button variant="contained" onClick={handleBrowseClick}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileInput}
        multiple={multiple}
        accept=".xlsx,.xls,.txt"
      />
      <UploadFileIcon fontSize="small" />
    </Button>
  );
};

export default FileUpload;
