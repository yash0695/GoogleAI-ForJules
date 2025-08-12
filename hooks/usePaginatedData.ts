
import { useState, useMemo } from 'react';

const ITEMS_PER_PAGE = 6;

interface UsePaginatedDataProps<T> {
  data: T[];
  filterFn: (item: T, filters: any) => boolean;
  initialFilters: any;
}

export const usePaginatedData = <T>({ data, filterFn, initialFilters }: UsePaginatedDataProps<T>) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState(initialFilters);

  const filteredData = useMemo(() => {
    // The page is reset inside the `updateFilters` function when filters change.
    // Putting state updates inside `useMemo` is a side effect and should be avoided.
    return data.filter(item => filterFn(item, filters));
  }, [data, filters, filterFn]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);

  const paginatedData = useMemo(() => {
    // Ensure currentPage is valid
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages) || 1;
    const startIndex = (validCurrentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, totalPages]);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };
  
  const updateFilters = (newFilters: React.SetStateAction<any>) => {
    setFilters(newFilters);
    setCurrentPage(1); // Explicitly reset page when filters are updated.
  };

  const paginationProps = {
    currentPage: Math.min(Math.max(1, currentPage), totalPages) || 1,
    totalPages,
    onPageChange: handlePageChange,
    totalItems: filteredData.length,
    itemsPerPage: ITEMS_PER_PAGE,
  };

  return {
    paginatedData,
    filters,
    setFilters: updateFilters,
    paginationProps,
  };
};