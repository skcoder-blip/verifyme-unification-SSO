import React from 'react';
import { Box, Grid, styled, Typography } from '@mui/material';
import Input from '../../components/atom/input/Input';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Button } from '../../components/atom/button';
import SearchIcon from '../../assets/icons/Search';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { useNavigate } from 'react-router-dom';
import { themeConfig } from '../../theme';
import { DocumentTypeT, fetchDocumentsParam } from './types';
import { getAllDocumentTypePaginated } from './api/getAllDocumentType';
import DocTypeCard from './components/DocTypeCard';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

const breadcrumbItems = [{ label: 'Document Types', path: '/documenttypes' }];

const StyledContainer = styled(Box)(({ theme }) => ({
  '&::-webkit-scrollbar': {
    width: '8px',
    height: '8px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.grey[300],
    borderRadius: '10px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: theme.palette.common.white,
  },
  overflowY: 'auto',
  maxHeight: '60vh',
}));

const ProjectPage = () => {
  const navigate = useNavigate();

  const [search, setSearch] = React.useState('');
  const [searchValue, setSearchValue] = React.useState('');
  //modal
  const userRole = useSelector(
    (state: RootState) => state.userDetailsSelection.user?.role
  );

  const handleScroll = () => {
    const tableContainer = document.getElementById('container');
    if (tableContainer) {
      const scrollHeight = tableContainer.scrollHeight;
      const scrollTop = tableContainer.scrollTop;
      const clientHeight = tableContainer.clientHeight;
      if (
        scrollTop + clientHeight >= scrollHeight * 0.9 &&
        hasNextPage &&
        !isFetchingNextPage
      ) {
        fetchNextPage();
      }
    }
  };

  const fetchDocumentList = async ({
    pageParam,
  }: fetchDocumentsParam): Promise<DocumentTypeT[]> => {
    const response = await getAllDocumentTypePaginated(
      36,
      pageParam || 1,
      searchValue
    );
    return response;
  };

  const {
    data: documentData,
    status,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['documenttypes'],
    queryFn: fetchDocumentList,
    initialPageParam: 1,
    getNextPageParam: (lastPage, lastPageParam) => {
      if (lastPage && lastPage.length === 0) {
        return undefined;
      }
      return lastPageParam.length + 1;
    },
    getPreviousPageParam: (firstPageParam) => {
      if (firstPageParam.length <= 1) {
        return undefined;
      }
      return firstPageParam.length - 1;
    },
  });

  React.useEffect(() => {
    const container = document.getElementById('container');
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [hasNextPage, isFetchingNextPage]);

  React.useEffect(() => {
    refetch();
  }, [searchValue]);

  return status === 'success' ? (
    <Box sx={{ marginTop: '-5px', paddingRight: '20px' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Breadcrumb items={breadcrumbItems} />
        {userRole === 'org_admin' && (
          <Box>
            <Button
              size="small"
              onClick={() => navigate('/documenttypes/create')}
            >
              Create Document
            </Button>
          </Box>
        )}
      </Box>
      <Box>
        <Typography
          component={'h1'}
          variant="h2"
          sx={{
            mt: 3,
            mb: 3,
            color: themeConfig.PRIMARY_MAIN_COLOR,
            fontWeight: 600,
          }}
        >
          Document Types List
        </Typography>
      </Box>
      <Box
        key="filters"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <Box
          sx={{ display: 'flex', flex: 1, alignItems: 'center', gap: '5px' }}
        >
          <Input
            size="small"
            sx={{ width: '25.5vw' }}
            placeholder="Search by name"
            onChange={(event) => {
              setSearch(event.target.value);
              if (event.target.value === '') {
                setSearchValue('');
              }
            }}
          />
          <Button
            variant="secondary"
            startIcon={<SearchIcon />}
            sx={{ flexShrink: 0, fontWeight: 500 }}
            onClick={() => setSearchValue(search)}
          >
            Search
          </Button>
        </Box>
      </Box>
      <StyledContainer id="container" sx={{ marginTop: '2rem' }}>
        <Grid container spacing={1}>
          {documentData.pages.map((page, index) => (
            <React.Fragment key={index}>
              {page &&
                page.map((document, index) => (
                  <Grid item xs={2} key={index}>
                    <DocTypeCard document={document} />
                  </Grid>
                ))}
            </React.Fragment>
          ))}
        </Grid>
      </StyledContainer>
    </Box>
  ) : (
    <Box>Loadingg....</Box>
  );
};

export default ProjectPage;
