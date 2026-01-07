import React from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  styled,
  TableContainerProps,
  TableCellProps,
  IconButton,
} from '@mui/material';
import { useInfiniteQuery } from '@tanstack/react-query';
import SwapVertIcon from '@mui/icons-material/SwapVert';

interface InfiniteScrollTableProps<T> extends TableContainerProps {
  queryKey: string;
  queryFn: (params: object) => Promise<T[] | null>;
  refetchParams?: unknown[];
  refetchInterval?: number;
  children?: React.ReactNode;
}

interface TableColumnProps<T> extends TableCellProps {
  columname: string;
  dropDown?: boolean;
  sort?: boolean;
  showFilter?: boolean;
  sortColumnName?: string;
  filterValue?: { label: string; value: string }[];
  handleFilter?: (evt: React.ChangeEvent<HTMLSelectElement>) => void;
  handleSortBy?: (value: string) => void;
  rendercell: (row: T | undefined, index: number) => React.ReactNode;
  children?: React.ReactNode;
  hidden?: boolean;
}

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  position: 'sticky',
  top: 0,
  backgroundColor: theme.palette.common.white,
  zIndex: 1,
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&.MuiTableRow-root:hover': {
    backgroundColor: theme.palette.grey.A400,
  },
}));

const StyledTableCell = styled(TableCell)(() => ({
  '&.MuiTableCell-root': {
    padding: '10px',
  },
}));

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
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
}));

export const TableColumn = <T,>({
  columname,
  sort,
  handleSortBy,
  showFilter,
  filterValue,
  handleFilter,
  sortColumnName,
  ...props
}: TableColumnProps<T>) => {
  return (
    <StyledTableCell {...props}>
      {columname}
      {sort &&
        handleSortBy &&
        (sortColumnName === columname ? (
          <IconButton
            onClick={() => {
              handleSortBy(columname);
            }}
          >
            <SwapVertIcon sx={{ color: '#6666CC' }} />
          </IconButton>
        ) : (
          <IconButton
            onClick={() => {
              handleSortBy(columname);
            }}
          >
            <SwapVertIcon />
          </IconButton>
        ))}
      {showFilter && filterValue && handleFilter && (
        <>
          <select
            style={{ marginLeft: '5px' }}
            name="filter"
            id="filter"
            onChange={(e) => handleFilter(e)}
          >
            {filterValue.map((element) => {
              return (
                <option key={element.value} value={element.value}>
                  {element.label}
                </option>
              );
            })}
          </select>
        </>
      )}
    </StyledTableCell>
  );
};

export const TableValues = <T,>({
  rendercell,
  row,
  index,
  ...props
}: TableColumnProps<T> & { row?: T; index?: number }) => {
  return (
    <StyledTableCell {...props}>
      {rendercell(row, index ? index : 0)}
    </StyledTableCell>
  );
};

const InfiniteScrollTable = <T,>({
  queryKey,
  queryFn,
  refetchParams,
  children,
  refetchInterval,
  ...props
}: InfiniteScrollTableProps<T>) => {
  const handleScroll = () => {
    const tableContainer = document.getElementById('table-container');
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

  const {
    data: tableData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    status,
  } = useInfiniteQuery({
    queryKey: [queryKey],
    queryFn: queryFn,
    initialPageParam: 1,
    getNextPageParam: (lastPage, lastPageParam) => {
      if (lastPage && lastPage.length === 0) {
        return undefined;
      }
      return lastPageParam && lastPageParam.length + 1;
    },
    getPreviousPageParam: (firstPageParam) => {
      if (firstPageParam && firstPageParam.length <= 1) {
        return undefined;
      }
      return firstPageParam && firstPageParam.length - 1;
    },
    refetchInterval: refetchInterval ? refetchInterval : false,
  });

  React.useEffect(() => {
    const tableContainer = document.getElementById('table-container');
    if (tableContainer) {
      tableContainer.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (tableContainer) {
        tableContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, [hasNextPage, isFetchingNextPage]);

  React.useEffect(() => {
    refetchParams && refetch();
  }, refetchParams);

  return status === 'pending' ? (
    <div>Loading...</div>
  ) : (
    <StyledTableContainer id="table-container" {...props}>
      <Table size="small">
        <StyledTableHead>
          <TableRow>
            {React.Children.map(
              children as never,
              (child: React.ReactElement<TableColumnProps<T>>) => {
                if (!child.props.hidden) {
                  return (
                    <TableColumn<T>
                      {...child?.props}
                      key={child?.props.columname}
                      handleSortBy={child.props.handleSortBy}
                      columname={child?.props.columname}
                      rendercell={child?.props.rendercell}
                      sortColumnName={child?.props.sortColumnName}
                    />
                  );
                }
              }
            )}
          </TableRow>
        </StyledTableHead>
        <TableBody>
          {tableData &&
            tableData.pages &&
            tableData.pages.map((page, pageIndex) => (
              <React.Fragment key={pageIndex}>
                {page &&
                  page.map((row, rowIndex) => (
                    <StyledTableRow key={rowIndex}>
                      {React.Children.map(
                        children as never,
                        (child: React.ReactElement<TableColumnProps<T>>) => {
                          if (!child.props.hidden) {
                            return (
                              <TableValues<T>
                                {...child.props}
                                key={child.props.columname}
                                columname={child.props.columname}
                                rendercell={child.props.rendercell}
                                row={row as T}
                                index={rowIndex + 1 + pageIndex * 10}
                              />
                            );
                          }
                        }
                      )}
                    </StyledTableRow>
                  ))}
              </React.Fragment>
            ))}
        </TableBody>
      </Table>
      {tableData && !tableData.pages[0]?.length && (
        <p
          style={{
            textAlign: 'center',
          }}
        >
          No Records Found
        </p>
      )}
    </StyledTableContainer>
  );
};

export default InfiniteScrollTable;
