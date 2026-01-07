import { Box, Button, styled, Typography } from '@mui/material';
import React, { useRef, useState } from 'react';
//import Upload from '../icons/Upload';

interface FileUploadProps {
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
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
    onFilesSelected(droppedFiles);
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const selectedFiles = Array.from(event.target.files);
      onFilesSelected(selectedFiles);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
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
      />
      <Typography variant="body1" color="text.secondary">
        {isDragging ? 'Drop here' : 'Drag and drop project files or'}
      </Typography>
      <BrowseButton
        //startIcon={<Upload />}
        variant="outlined"
        onClick={handleBrowseClick}
      >
        <Typography variant="button" fontWeight="regular">
          Browse
        </Typography>
      </BrowseButton>
    </UploadBox>
  );
};

export default FileUpload;
