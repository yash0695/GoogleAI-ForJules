
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, totalItems, itemsPerPage }) => {
  if (totalPages <= 1) {
    return null;
  }

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex items-center justify-between mt-6 px-1 flex-wrap gap-4">
      <div className="text-sm text-text-secondary">
        Showing <span className="font-medium">{startItem}</span> to <span className="font-medium">{endItem}</span> of <span className="font-medium">{totalItems}</span> results
      </div>
      <div className="flex items-center gap-2">
        <Button 
          variant="secondary"
          onClick={() => onPageChange(currentPage - 1)} 
          disabled={currentPage === 1}
          className="px-3 py-1.5"
        >
          <ChevronLeft size={16} className="mr-1" />
          Previous
        </Button>
        <span className="text-sm text-text-secondary px-2">
          Page {currentPage} of {totalPages}
        </span>
        <Button 
          variant="secondary"
          onClick={() => onPageChange(currentPage + 1)} 
          disabled={currentPage === totalPages}
          className="px-3 py-1.5"
        >
          Next
          <ChevronRight size={16} className="ml-1" />
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
