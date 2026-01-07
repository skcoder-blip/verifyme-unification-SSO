import React from 'react';
import MoreVert from '@mui/icons-material/MoreVert';
import {
  Box,
  IconButton,
  Paper,
  styled,
  Typography,
  MenuItem,
  Menu,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { themeConfig } from '../../../theme';
import AlertModal from './modals/AlertModal';
import { useMutation } from '@tanstack/react-query';
import { deleteDocumentType } from '../api/deleteDocumentType';
import toast from 'react-hot-toast';
import { DocumentTypeT } from '../types/documenttype';
import queryClient from '../../../lib/queryClient';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';

interface DocTypeCardProps {
  document: DocumentTypeT;
}

const CardContainer = styled(Box)(() => ({
  minWidth: '4rem',
  minHeight: '7rem',
  maxWidth: '13.25rem',
  padding: '1rem',
  borderRadius: '10px',
  marginRight: '1rem',
  marginBottom: '1.5rem',
}));

const StyledMenuItem = styled(MenuItem)(() => ({
  display: 'flex',
  justifyContent: 'space-between',
}));

const DocTypeCard: React.FC<DocTypeCardProps> = ({ document, ...props }) => {
  const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(
    null
  );
  const [selectedDocument, setSelectedDocument] =
    React.useState<DocumentTypeT | null>(null);

  const [deleteOpen, setDeleteOpen] = React.useState<boolean>(false);

  const user = useSelector(
    (state: RootState) => state.userDetailsSelection.user
  );

  const handleDeleteModalOpen = () => setDeleteOpen(true);
  const handleDeleteModalClose = () => setDeleteOpen(false);

  const navigate = useNavigate();

  const DeleteDocumentType = useMutation({
    mutationFn: deleteDocumentType,
    onSuccess: () => {
      toast.success(`Deleted Document type ${selectedDocument?.docType}`);
      queryClient.invalidateQueries({
        queryKey: ['documenttypes'],
      });
    },
    onError: () => {
      toast.error('Project Delete Error');
    },
  });

  const handleDeleteDocumentType = () => {
    selectedDocument?._id &&
      DeleteDocumentType.mutate({ documentTypeId: selectedDocument._id });
  };

  return (
    <CardContainer {...props} component={Paper}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h4">{document.docType}</Typography>
          <Typography variant="body2" sx={{ marginTop: '1rem' }}>
            {document.description}
          </Typography>
        </Box>
        <Box>
          <IconButton
            onClick={(e) => {
              setAnchorElement(e.currentTarget);
              setSelectedDocument(document);
            }}
          >
            <MoreVert fontSize="small" sx={{ fontSize: 15 }} />
          </IconButton>
        </Box>
        <Menu
          open={Boolean(anchorElement)}
          anchorEl={anchorElement}
          keepMounted
          onClose={() => setAnchorElement(null)}
        >
          <StyledMenuItem
            value="edit"
            onMouseDown={() => {
              navigate(`/documenttypes/${selectedDocument?._id}`);
              setAnchorElement(null);
            }}
          >
            <Typography variant="body1" sx={{ marginRight: '2em' }}>
              Edit
            </Typography>
            <EditIcon
              sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
            />
          </StyledMenuItem>
          {user && user.role === 'org_admin' && (
            <StyledMenuItem
              value="delete"
              onClick={() => {
                handleDeleteModalOpen();
                setAnchorElement(null);
              }}
            >
              <Typography variant="body1" sx={{ marginRight: '2em' }}>
                Delete
              </Typography>
              <DeleteIcon
                sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
              />
            </StyledMenuItem>
          )}
        </Menu>
      </Box>
      <AlertModal
        open={deleteOpen}
        handleClose={handleDeleteModalClose}
        content={{
          header: 'Delete',
          body: `Are you sure want to delete ${document.docType} document type`,
        }}
        handleFunction={() => {
          handleDeleteDocumentType();
          handleDeleteModalClose();
        }}
        approveButtonText="Confirm"
      />
    </CardContainer>
  );
};

export default DocTypeCard;
